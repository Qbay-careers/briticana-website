export type CertificateStatusCategory =
  | "verified"
  | "revoked"
  | "expired"
  | "pending"
  | "unissued";

/**
 * Approved public fields only.
 * Confidential fields (email, phone, address, payment info, internal notes)
 * are never mapped, cached, or returned.
 */
export type PublicCertificateRecord = {
  studentName?: string;
  studentId?: string;
  certificateId?: string;
  internshipProgramme?: string;
  internshipRole?: string;
  internshipDuration?: string;
  internshipStartDate?: string;
  internshipCompletionDate?: string;
  certificateIssueDate?: string;
  certificateStatus?: string;
  issuingOrganisation: string;
  statusCategory: CertificateStatusCategory;
};

export type VerifyLookupStatus =
  | "verified"
  | "status_issue"
  | "not_found"
  | "duplicate_certificate_id"
  | "invalid_input"
  | "rate_limited"
  | "service_unavailable";

export type VerifyCertificateApiResponse =
  | {
      ok: true;
      status: "verified" | "status_issue";
      matchedBy: "certificate_id" | "student_id";
      records: PublicCertificateRecord[];
    }
  | {
      ok: false;
      status: Exclude<VerifyLookupStatus, "verified" | "status_issue">;
      error: string;
      message: string;
    };
