import type {
  CertificateStatusCategory,
  PublicCertificateRecord,
  VerifyCertificateApiResponse,
} from "@/lib/certificates/types";

export type MappedField =
  | "studentName"
  | "studentId"
  | "certificateId"
  | "internshipProgramme"
  | "internshipRole"
  | "internshipDuration"
  | "internshipStartDate"
  | "internshipCompletionDate"
  | "certificateIssueDate"
  | "certificateStatus"
  | "certificateIssuedFlag"
  | "issuingOrganisation";

export type ColumnMap = Partial<Record<MappedField, number>>;

const FIELD_ALIASES: Record<MappedField, string[]> = {
  studentId: [
    "student id",
    "studentid",
    "learner id",
    "learnerid",
    "intern id",
    "internid",
    "briticana id",
    "student code",
    "registration id",
    "roll no",
    "roll number",
    "id",
  ],
  certificateId: [
    "certificate id",
    "certificateid",
    "cert id",
    "certid",
    "certificate no",
    "certificate number",
    "cert no",
    "verification id",
    "verification code",
    "credential id",
    "code",
  ],
  studentName: [
    "student name",
    "learner name",
    "intern name",
    "candidate name",
    "full name",
    "name",
  ],
  internshipProgramme: [
    "internship programme",
    "internship program",
    "programme",
    "program",
    "domain",
    "track",
    "course",
    "department",
  ],
  internshipRole: [
    "internship role",
    "role",
    "position",
    "job title",
    "designation",
  ],
  internshipDuration: [
    "internship duration",
    "duration",
    "period",
    "tenure",
  ],
  internshipStartDate: [
    "internship start date",
    "start date",
    "commencement date",
    "from date",
    "started on",
  ],
  internshipCompletionDate: [
    "internship completion date",
    "completion date",
    "end date",
    "completed date",
    "completed on",
    "to date",
  ],
  certificateIssueDate: [
    "certificate issue date",
    "issue date",
    "issued date",
    "date of issue",
    "issued on",
  ],
  certificateStatus: [
    "certificate status",
    "verification status",
    "cert status",
    "status",
    "completion status",
  ],
  certificateIssuedFlag: [
    "certificate issued",
    "is issued",
    "issued",
  ],
  issuingOrganisation: [
    "issuing organisation",
    "issuing organization",
    "organisation",
    "organization",
    "issuer",
  ],
};

export function normalizeHeader(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Dynamically maps header cells to approved public fields.
 * First tries exact alias matches, then safe substring matches for multi-word headers.
 */
export function buildColumnMap(headerRow: string[]): ColumnMap {
  const normalized = headerRow.map((cell) => normalizeHeader(String(cell ?? "")));
  const map: ColumnMap = {};
  const usedColumns = new Set<number>();

  // Pass 1: exact alias matches in priority order
  for (const field of Object.keys(FIELD_ALIASES) as MappedField[]) {
    for (const alias of FIELD_ALIASES[field]) {
      const idx = normalized.findIndex((h, i) => !usedColumns.has(i) && h === alias);
      if (idx !== -1) {
        map[field] = idx;
        usedColumns.add(idx);
        break;
      }
    }
  }

  // Pass 2: contains match for unmapped fields (only for aliases >= 5 chars to avoid false positives)
  for (const field of Object.keys(FIELD_ALIASES) as MappedField[]) {
    if (map[field] !== undefined) continue;
    for (const alias of FIELD_ALIASES[field]) {
      if (alias.length < 5) continue;
      const idx = normalized.findIndex(
        (h, i) => !usedColumns.has(i) && h.includes(alias),
      );
      if (idx !== -1) {
        map[field] = idx;
        usedColumns.add(idx);
        break;
      }
    }
  }

  return map;
}

/**
 * Detects the header row index (0-based) within the first 10 rows when
 * GOOGLE_SHEETS_HEADER_ROW is not explicitly configured.
 */
export function detectHeaderRowIndex(rows: string[][], explicitOneBasedRow?: number): number {
  if (explicitOneBasedRow && Number.isInteger(explicitOneBasedRow) && explicitOneBasedRow >= 1) {
    return explicitOneBasedRow - 1;
  }

  const scanLimit = Math.min(rows.length, 10);
  let bestIdx = 0;
  let bestScore = -1;

  for (let r = 0; r < scanLimit; r += 1) {
    const candidateMap = buildColumnMap(rows[r] ?? []);
    let score = Object.keys(candidateMap).length;
    if (candidateMap.studentId !== undefined) score += 2;
    if (candidateMap.certificateId !== undefined) score += 2;
    if (candidateMap.studentName !== undefined) score += 1;

    if (score > bestScore) {
      bestScore = score;
      bestIdx = r;
    }
  }

  return bestIdx;
}

function cleanCell(row: string[], index: number | undefined): string | undefined {
  if (index === undefined) return undefined;
  const raw = row[index];
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function classifyCertificateStatus(
  statusValue: string | undefined,
  issuedFlagValue: string | undefined,
): CertificateStatusCategory {
  const statusNorm = (statusValue ?? "").trim().toLowerCase();
  const flagNorm = (issuedFlagValue ?? "").trim().toLowerCase();

  if (
    statusNorm.includes("revok") ||
    statusNorm.includes("cancel") ||
    statusNorm.includes("invalid") ||
    statusNorm.includes("suspend") ||
    statusNorm.includes("withdraw")
  ) {
    return "revoked";
  }

  if (statusNorm.includes("expir")) {
    return "expired";
  }

  if (
    statusNorm.includes("pend") ||
    statusNorm.includes("in progress") ||
    statusNorm.includes("in-progress") ||
    statusNorm.includes("process") ||
    statusNorm.includes("review")
  ) {
    return "pending";
  }

  if (
    statusNorm.includes("unissued") ||
    statusNorm.includes("not issued") ||
    statusNorm.includes("not started") ||
    statusNorm.includes("not-started") ||
    statusNorm.includes("draft") ||
    statusNorm === "no" ||
    statusNorm === "false" ||
    flagNorm === "no" ||
    flagNorm === "false" ||
    flagNorm === "0" ||
    flagNorm === "unissued"
  ) {
    return "unissued";
  }

  const positiveStatuses = new Set([
    "issued",
    "valid",
    "verified",
    "active",
    "completed",
    "complete",
    "approved",
    "yes",
    "true",
  ]);

  if (
    positiveStatuses.has(statusNorm) ||
    statusNorm.includes("issued") ||
    statusNorm.includes("verified") ||
    statusNorm.includes("valid")
  ) {
    if (flagNorm && (flagNorm === "no" || flagNorm === "false" || flagNorm === "0")) {
      return "unissued";
    }
    return "verified";
  }

  if (flagNorm === "yes" || flagNorm === "true" || flagNorm === "1" || flagNorm === "issued") {
    return "verified";
  }

  return "unissued";
}

export function mapRowToPublicRecord(row: string[], map: ColumnMap): PublicCertificateRecord | null {
  const studentId = cleanCell(row, map.studentId);
  const certificateId = cleanCell(row, map.certificateId);

  // Skip completely empty rows or rows without any identifier
  if (!studentId && !certificateId) {
    return null;
  }

  const certificateStatus = cleanCell(row, map.certificateStatus);
  const issuedFlag = cleanCell(row, map.certificateIssuedFlag);
  const statusCategory = classifyCertificateStatus(certificateStatus, issuedFlag);

  const displayStatus =
    certificateStatus ??
    (statusCategory === "verified"
      ? "Issued"
      : statusCategory.charAt(0).toUpperCase() + statusCategory.slice(1));

  return {
    ...(cleanCell(row, map.studentName) ? { studentName: cleanCell(row, map.studentName) } : {}),
    ...(studentId ? { studentId } : {}),
    ...(certificateId ? { certificateId } : {}),
    ...(cleanCell(row, map.internshipProgramme)
      ? { internshipProgramme: cleanCell(row, map.internshipProgramme) }
      : {}),
    ...(cleanCell(row, map.internshipRole)
      ? { internshipRole: cleanCell(row, map.internshipRole) }
      : {}),
    ...(cleanCell(row, map.internshipDuration)
      ? { internshipDuration: cleanCell(row, map.internshipDuration) }
      : {}),
    ...(cleanCell(row, map.internshipStartDate)
      ? { internshipStartDate: cleanCell(row, map.internshipStartDate) }
      : {}),
    ...(cleanCell(row, map.internshipCompletionDate)
      ? { internshipCompletionDate: cleanCell(row, map.internshipCompletionDate) }
      : {}),
    ...(cleanCell(row, map.certificateIssueDate)
      ? { certificateIssueDate: cleanCell(row, map.certificateIssueDate) }
      : {}),
    certificateStatus: displayStatus,
    issuingOrganisation: cleanCell(row, map.issuingOrganisation) ?? "Briticana",
    statusCategory,
  };
}

export function matchNormalizedId(recordValue: string | undefined, queryNormalized: string): boolean {
  if (!recordValue) return false;
  return recordValue.trim().toLowerCase() === queryNormalized;
}

export function searchCertificateRecords(
  records: PublicCertificateRecord[],
  rawInput: string,
): { httpStatus: number; body: VerifyCertificateApiResponse } {
  const trimmed = rawInput.trim();
  const normalized = trimmed.toLowerCase();

  // 1. Exact match on Certificate ID first
  const certMatches = records.filter((r) => matchNormalizedId(r.certificateId, normalized));
  if (certMatches.length > 1) {
    return {
      httpStatus: 409,
      body: {
        ok: false,
        status: "duplicate_certificate_id",
        error: "Duplicate Certificate ID",
        message:
          "Multiple records share this Certificate ID. Please contact Briticana support for manual verification.",
      },
    };
  }

  if (certMatches.length === 1) {
    const record = certMatches[0];
    return {
      httpStatus: 200,
      body: {
        ok: true,
        status: record.statusCategory === "verified" ? "verified" : "status_issue",
        matchedBy: "certificate_id",
        records: [record],
      },
    };
  }

  // 2. Exact match on Student ID (may match multiple certificates for one student)
  const studentMatches = records.filter((r) => matchNormalizedId(r.studentId, normalized));
  if (studentMatches.length > 0) {
    const hasVerified = studentMatches.some((r) => r.statusCategory === "verified");
    return {
      httpStatus: 200,
      body: {
        ok: true,
        status: hasVerified ? "verified" : "status_issue",
        matchedBy: "student_id",
        records: studentMatches,
      },
    };
  }

  return {
    httpStatus: 404,
    body: {
      ok: false,
      status: "not_found",
      error: "Certificate Not Found",
      message:
        "We could not find a matching certificate in the official Briticana records. Please check your Student ID or Certificate ID and try again.",
    },
  };
}
