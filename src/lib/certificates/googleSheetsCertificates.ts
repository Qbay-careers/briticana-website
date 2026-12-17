import { google } from "googleapis";

import { getServiceAccountCredentials, hasServiceAccountCredentials } from "@/lib/applications/googleServiceAccount";
import {
  buildColumnMap,
  detectHeaderRowIndex,
  mapRowToPublicRecord,
  type ColumnMap,
} from "@/lib/certificates/columnMapper";
import type { PublicCertificateRecord } from "@/lib/certificates/types";

const SHEETS_READONLY_SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const CACHE_TTL_MS = 60_000;

type CachedSheetData = {
  records: PublicCertificateRecord[];
  tabName: string;
  headerRowNumber: number;
  columnMap: ColumnMap;
  fetchedAt: number;
};

let cache: CachedSheetData | null = null;
let inFlightFetch: Promise<CachedSheetData> | null = null;

function normalizePrivateKey(raw: string): string {
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

function getSpreadsheetId(): string {
  const id =
    process.env.GOOGLE_SHEETS_CERTIFICATES_SPREADSHEET_ID?.trim() ||
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  if (!id) {
    throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID is not configured.");
  }
  return id;
}

function getReadOnlyCredentials(): { client_email: string; private_key: string } {
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY?.trim();

  if (clientEmail && privateKey) {
    return {
      client_email: clientEmail,
      private_key: normalizePrivateKey(privateKey),
    };
  }

  return getServiceAccountCredentials();
}

export function isCertificateSheetsConfigured(): boolean {
  const hasSpreadsheetId = Boolean(
    process.env.GOOGLE_SHEETS_CERTIFICATES_SPREADSHEET_ID?.trim() ||
      process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim(),
  );
  const hasDirectCreds = Boolean(
    process.env.GOOGLE_SHEETS_CLIENT_EMAIL?.trim() &&
      process.env.GOOGLE_SHEETS_PRIVATE_KEY?.trim(),
  );
  return hasSpreadsheetId && (hasDirectCreds || hasServiceAccountCredentials());
}

function createReadOnlySheetsClient() {
  const { client_email, private_key } = getReadOnlyCredentials();
  const auth = new google.auth.JWT({
    email: client_email,
    key: private_key,
    scopes: [SHEETS_READONLY_SCOPE],
  });
  return google.sheets({ version: "v4", auth });
}

function quoteSheetName(tabName: string): string {
  const escaped = tabName.replace(/'/g, "''");
  return `'${escaped}'`;
}

function parseExplicitHeaderRow(): number | undefined {
  const raw = process.env.GOOGLE_SHEETS_HEADER_ROW?.trim();
  if (!raw) return undefined;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    throw new Error("GOOGLE_SHEETS_HEADER_ROW must be a positive integer.");
  }
  return parsed;
}

async function fetchTabValues(
  sheets: ReturnType<typeof google.sheets>,
  spreadsheetId: string,
  tabName: string,
): Promise<string[][]> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: quoteSheetName(tabName),
    valueRenderOption: "FORMATTED_VALUE",
  });
  const values = res.data.values ?? [];
  return values.map((row) => row.map((cell) => (cell === undefined || cell === null ? "" : String(cell))));
}

async function resolveTabAndRows(
  sheets: ReturnType<typeof google.sheets>,
  spreadsheetId: string,
): Promise<{ tabName: string; rows: string[][] }> {
  const configuredTab =
    process.env.GOOGLE_SHEETS_CERTIFICATES_TAB_NAME?.trim() ||
    process.env.GOOGLE_SHEETS_TAB_NAME?.trim();

  if (configuredTab) {
    const rows = await fetchTabValues(sheets, spreadsheetId, configuredTab);
    return { tabName: configuredTab, rows };
  }

  // Dynamically inspect spreadsheet tab names when no tab name is configured
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties(title,hidden)",
  });

  const visibleTabs = (meta.data.sheets ?? [])
    .filter((s) => !s.properties?.hidden && s.properties?.title)
    .map((s) => s.properties!.title as string);

  if (visibleTabs.length === 0) {
    throw new Error("No visible tabs found in the certificate spreadsheet.");
  }

  const explicitHeaderRow = parseExplicitHeaderRow();

  // If multiple tabs exist, pick the first tab that contains Student ID or Certificate ID headers
  for (const tab of visibleTabs) {
    const rows = await fetchTabValues(sheets, spreadsheetId, tab);
    if (rows.length === 0) continue;
    const headerIdx = detectHeaderRowIndex(rows, explicitHeaderRow);
    const colMap = buildColumnMap(rows[headerIdx] ?? []);
    if (colMap.certificateId !== undefined || colMap.studentId !== undefined) {
      return { tabName: tab, rows };
    }
  }

  const fallbackTab = visibleTabs[0];
  const fallbackRows = await fetchTabValues(sheets, spreadsheetId, fallbackTab);
  return { tabName: fallbackTab, rows: fallbackRows };
}

async function fetchFreshCertificateData(): Promise<CachedSheetData> {
  const spreadsheetId = getSpreadsheetId();
  const sheets = createReadOnlySheetsClient();
  const explicitHeaderRow = parseExplicitHeaderRow();

  const { tabName, rows } = await resolveTabAndRows(sheets, spreadsheetId);
  if (rows.length === 0) {
    return {
      records: [],
      tabName,
      headerRowNumber: 1,
      columnMap: {},
      fetchedAt: Date.now(),
    };
  }

  const headerIdx = detectHeaderRowIndex(rows, explicitHeaderRow);
  const headerRow = rows[headerIdx] ?? [];
  const columnMap = buildColumnMap(headerRow);

  if (columnMap.studentId === undefined && columnMap.certificateId === undefined) {
    throw new Error(
      `Could not locate Student ID or Certificate ID columns in tab "${tabName}".`,
    );
  }

  const records: PublicCertificateRecord[] = [];
  for (let i = headerIdx + 1; i < rows.length; i += 1) {
    const mapped = mapRowToPublicRecord(rows[i] ?? [], columnMap);
    if (mapped) {
      records.push(mapped);
    }
  }

  return {
    records,
    tabName,
    headerRowNumber: headerIdx + 1,
    columnMap,
    fetchedAt: Date.now(),
  };
}

/**
 * Returns normalized public certificate records using a strict <= 60s server-side cache.
 * Never serves stale/expired cache if refreshing from Google Sheets fails.
 */
export async function getCertificateRecords(): Promise<PublicCertificateRecord[]> {
  const now = Date.now();
  if (cache && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.records;
  }

  // Expire stale cache immediately so it can never be served on refresh failure
  cache = null;

  if (!inFlightFetch) {
    inFlightFetch = fetchFreshCertificateData()
      .then((fresh) => {
        cache = fresh;
        return fresh;
      })
      .finally(() => {
        inFlightFetch = null;
      });
  }

  const freshData = await inFlightFetch;
  return freshData.records;
}

export function clearCertificateCache(): void {
  cache = null;
  inFlightFetch = null;
}
