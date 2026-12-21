import { buildColumnMap, mapRowToPublicRecord } from "@/lib/certificates/columnMapper";
import type { PublicCertificateRecord } from "@/lib/certificates/types";

/**
 * The web app link of the small script inside the certificate Sheet (Certificates.gs). It only answers for one exact ID and only
 * with the public columns, so the link is no secret.
 */
const CERTIFICATE_SCRIPT_URL =
  process.env.CERTIFICATE_SCRIPT_URL?.trim() ||
  "https://script.google.com/macros/s/AKfycbw5Q6_RjQsl-8HTAtiB3llRSg2yoON-gHU9w1O9AfWidduYfCOMoU6CmK7Qo557H1DmHg/exec";

export async function lookUpWithScript(id: string): Promise<PublicCertificateRecord[]> {
  const r = await fetch(CERTIFICATE_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ id }),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const d = (await r.json()) as { ok?: boolean; message?: string; head?: string[]; rows?: string[][] };
  if (!d.ok || !Array.isArray(d.head) || !Array.isArray(d.rows)) throw new Error(d.message || "The certificate Sheet did not answer.");
  const map = buildColumnMap(d.head);
  return d.rows.map((row) => mapRowToPublicRecord(row.map(String), map)).filter((x): x is PublicCertificateRecord => x !== null);
}
