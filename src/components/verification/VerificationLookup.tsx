"use client";

import { useRef, useState } from "react";

import VerificationForm from "@/components/verification/VerificationForm";
import VerificationResult, {
  type VerificationResultState,
} from "@/components/verification/VerificationResult";
import type { VerifyCertificateApiResponse } from "@/lib/certificates/types";

export default function VerificationLookup() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<VerificationResultState>({ status: "idle" });
  const inFlightRef = useRef(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (inFlightRef.current) {
      return;
    }

    const trimmed = code.trim();
    if (!trimmed) {
      setResult({
        status: "invalid",
        message: "Please enter a Student ID or Certificate ID.",
      });
      return;
    }

    inFlightRef.current = true;
    setResult({ status: "loading" });

    try {
      const response = await fetch("/api/certificates/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: trimmed }),
      });

      let data: VerifyCertificateApiResponse | null = null;
      try {
        data = (await response.json()) as VerifyCertificateApiResponse;
      } catch {
        data = null;
      }

      if (response.ok && data && data.ok) {
        if (data.status === "verified") {
          setResult({
            status: "verified",
            matchedBy: data.matchedBy,
            records: data.records,
          });
          return;
        }

        setResult({
          status: "status-issue",
          matchedBy: data.matchedBy,
          records: data.records,
        });
        return;
      }

      if (data && !data.ok) {
        if (data.status === "not_found") {
          setResult({ status: "not-found" });
          return;
        }
        if (data.status === "invalid_input") {
          setResult({ status: "invalid", message: data.message });
          return;
        }
        if (data.status === "duplicate_certificate_id") {
          setResult({ status: "duplicate", message: data.message });
          return;
        }
        if (data.status === "rate_limited") {
          setResult({
            status: "error",
            title: "Too Many Requests",
            message: data.message,
          });
          return;
        }
      }

      setResult({
        status: "error",
        title: "Verification Temporarily Unavailable",
        message: "Please try again shortly.",
      });
    } catch {
      setResult({
        status: "error",
        title: "Verification Temporarily Unavailable",
        message: "Please try again shortly.",
      });
    } finally {
      inFlightRef.current = false;
    }
  }

  return (
    <div className="row g-4 justify-content-center">
      <div className="col-lg-5">
        <VerificationForm
          code={code}
          onCodeChange={setCode}
          onSubmit={handleSubmit}
          isLoading={result.status === "loading"}
        />
      </div>
      <div className="col-lg-7">
        <VerificationResult state={result} />
      </div>
    </div>
  );
}
