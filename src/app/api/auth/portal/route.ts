import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PORTAL = (process.env.LMS_URL?.trim() || "https://lms.briticana.us").replace(/\/$/, "");
let seen: { open: boolean; at: number } | null = null;

/**
 * Does the student portal accept the sign-in form of this website yet?
 * The portal answers 404 while its setting STUDENT_LOGIN_ORIGIN is empty, and 403 (wrong sender) once it is on.
 * No account details are sent. If the portal does not answer, "open" is null and the page keeps its form.
 */
export async function GET() {
  if (!seen || Date.now() - seen.at > 30_000) {
    try {
      const r = await fetch(`${PORTAL}/student-login`, {
        method: "POST",
        headers: { Origin: "https://door-check.invalid" },
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (r.status === 403 || r.status === 404) seen = { open: r.status === 403, at: Date.now() };
      else seen = null;
    } catch {
      seen = null;
    }
  }
  return NextResponse.json({ open: seen?.open ?? null }, { headers: { "Cache-Control": "no-store" } });
}
