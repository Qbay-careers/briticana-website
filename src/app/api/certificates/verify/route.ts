import { NextResponse } from "next/server";

import { searchCertificateRecords } from "@/lib/certificates/columnMapper";
import {
  getCertificateRecords,
  isCertificateSheetsConfigured,
} from "@/lib/certificates/googleSheetsCertificates";
import { hasCertificateScript, lookUpWithScript } from "@/lib/certificates/certificateScript";
import type { VerifyCertificateApiResponse } from "@/lib/certificates/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const MAX_ID_LENGTH = 64;
const UNSAFE_INPUT_PATTERN = /[\u0000-\u001F\u007F<>{};`$]/;

const rateLimitHits = new Map<string, number[]>();

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkRateLimit(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const recent = (rateLimitHits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    rateLimitHits.set(ip, recent);
    return { limited: true, retryAfterSec };
  }

  recent.push(now);
  rateLimitHits.set(ip, recent);

  // Prune stale IP buckets occasionally to prevent unbounded memory growth
  if (rateLimitHits.size > 5000) {
    rateLimitHits.forEach((timestamps, key) => {
      if (timestamps.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) {
        rateLimitHits.delete(key);
      }
    });
  }

  return { limited: false, retryAfterSec: 0 };
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Non-browser / same-origin requests without Origin header
    return true;
  }

  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }

  const allowedHosts = new Set<string>();
  const reqHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (reqHost) {
    allowedHosts.add(reqHost.split(",")[0].trim().toLowerCase());
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // Ignore malformed env URL
    }
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    allowedHosts.add(vercelUrl.toLowerCase());
  }

  return allowedHosts.has(originHost);
}

function jsonResponse(body: VerifyCertificateApiResponse, status: number, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return jsonResponse(
      {
        ok: false,
        status: "invalid_input",
        error: "Forbidden",
        message: "Cross-origin verification requests are not permitted.",
      },
      403,
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(ip);
  if (rate.limited) {
    return jsonResponse(
      {
        ok: false,
        status: "rate_limited",
        error: "Too Many Requests",
        message: "Too many verification attempts. Please wait a minute and try again.",
      },
      429,
      { "Retry-After": String(rate.retryAfterSec) },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(
      {
        ok: false,
        status: "invalid_input",
        error: "Invalid Request",
        message: "Please enter a valid Student ID or Certificate ID.",
      },
      400,
    );
  }

  if (!payload || typeof payload !== "object" || typeof (payload as { id?: unknown }).id !== "string") {
    return jsonResponse(
      {
        ok: false,
        status: "invalid_input",
        error: "Invalid Input",
        message: "Please enter a Student ID or Certificate ID.",
      },
      400,
    );
  }

  const trimmedId = (payload as { id: string }).id.trim();

  if (!trimmedId) {
    return jsonResponse(
      {
        ok: false,
        status: "invalid_input",
        error: "Invalid Input",
        message: "Please enter a Student ID or Certificate ID.",
      },
      400,
    );
  }

  if (trimmedId.length > MAX_ID_LENGTH || UNSAFE_INPUT_PATTERN.test(trimmedId)) {
    return jsonResponse(
      {
        ok: false,
        status: "invalid_input",
        error: "Invalid Input",
        message: "The entered ID format is invalid. Please check your Student ID or Certificate ID.",
      },
      400,
    );
  }

  if (!hasCertificateScript() && !isCertificateSheetsConfigured()) {
    console.error("Certificate verification failed: Google Sheets credentials or spreadsheet ID not configured.");
    return jsonResponse(
      {
        ok: false,
        status: "service_unavailable",
        error: "Verification Temporarily Unavailable",
        message: "Please try again shortly.",
      },
      503,
    );
  }

  try {
    const records = hasCertificateScript() ? await lookUpWithScript(trimmedId) : await getCertificateRecords();
    const { httpStatus, body } = searchCertificateRecords(records, trimmedId);
    return jsonResponse(body, httpStatus);
  } catch (error) {
    console.error(
      "Certificate verification Google Sheets error:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return jsonResponse(
      {
        ok: false,
        status: "service_unavailable",
        error: "Verification Temporarily Unavailable",
        message: "Please try again shortly.",
      },
      503,
    );
  }
}
