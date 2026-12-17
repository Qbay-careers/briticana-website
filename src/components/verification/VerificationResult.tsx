import type {
  CertificateStatusCategory,
  PublicCertificateRecord,
} from "@/lib/certificates/types";

export type VerificationResultState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "verified"; matchedBy: "certificate_id" | "student_id"; records: PublicCertificateRecord[] }
  | { status: "status-issue"; matchedBy: "certificate_id" | "student_id"; records: PublicCertificateRecord[] }
  | { status: "not-found" }
  | { status: "invalid"; message: string }
  | { status: "duplicate"; message: string }
  | { status: "error"; title: string; message: string };

type VerificationResultProps = {
  state: VerificationResultState;
};

const DETAIL_ICONS: Record<string, string> = {
  "Student Name": "ri-user-3-line",
  "Student ID": "ri-id-card-line",
  "Certificate ID": "ri-hashtag",
  "Internship Programme": "ri-briefcase-line",
  "Internship Role": "ri-user-star-line",
  "Internship Duration": "ri-time-line",
  "Internship Start Date": "ri-calendar-event-line",
  "Internship Completion Date": "ri-calendar-check-line",
  "Certificate Issue Date": "ri-award-line",
  "Certificate Status": "ri-flag-line",
  "Issuing Organisation": "ri-building-line",
};

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="col-sm-6">
      <div className="d-flex align-items-start gap-2 py-2 border-bottom h-100">
        <i className={`${DETAIL_ICONS[label] ?? "ri-information-line"} text-secondary mt-1`} aria-hidden />
        <div>
          <span className="small text-secondary d-block">{label}</span>
          <span className="fw-medium">{value}</span>
        </div>
      </div>
    </div>
  );
}

function getStatusBadge(category: CertificateStatusCategory, label: string) {
  switch (category) {
    case "verified":
      return (
        <span className="badge text-bg-success d-inline-flex align-items-center gap-1 py-2 px-3">
          <i className="ri-shield-check-fill" aria-hidden /> {label}
        </span>
      );
    case "revoked":
      return (
        <span className="badge text-bg-danger d-inline-flex align-items-center gap-1 py-2 px-3">
          <i className="ri-close-circle-fill" aria-hidden /> {label}
        </span>
      );
    case "expired":
    case "pending":
    case "unissued":
    default:
      return (
        <span className="badge text-bg-warning d-inline-flex align-items-center gap-1 py-2 px-3">
          <i className="ri-time-line" aria-hidden /> {label}
        </span>
      );
  }
}

function getIssueHeading(category: CertificateStatusCategory): {
  title: string;
  description: string;
  iconClass: string;
} {
  switch (category) {
    case "revoked":
      return {
        title: "Certificate Revoked",
        description:
          "This certificate record has been revoked and is no longer valid in official Briticana records.",
        iconClass: "ri-close-circle-line text-danger",
      };
    case "expired":
      return {
        title: "Certificate Expired",
        description:
          "This certificate record has expired according to official Briticana records.",
        iconClass: "ri-error-warning-line text-warning",
      };
    case "pending":
      return {
        title: "Certificate Pending",
        description:
          "This certificate is currently pending processing and has not yet been issued.",
        iconClass: "ri-time-line text-warning",
      };
    case "unissued":
    default:
      return {
        title: "Certificate Not Issued",
        description:
          "A matching learner record was found, but the certificate has not yet been issued.",
        iconClass: "ri-information-line text-warning",
      };
  }
}

function CertificateRecordDetails({ record }: { record: PublicCertificateRecord }) {
  const fields: Array<{ label: string; value?: string }> = [
    { label: "Student Name", value: record.studentName },
    { label: "Student ID", value: record.studentId },
    { label: "Certificate ID", value: record.certificateId },
    { label: "Internship Programme", value: record.internshipProgramme },
    { label: "Internship Role", value: record.internshipRole },
    { label: "Internship Duration", value: record.internshipDuration },
    { label: "Internship Start Date", value: record.internshipStartDate },
    { label: "Internship Completion Date", value: record.internshipCompletionDate },
    { label: "Certificate Issue Date", value: record.certificateIssueDate },
    {
      label: "Certificate Status",
      value: record.certificateStatus,
    },
    { label: "Issuing Organisation", value: record.issuingOrganisation },
  ];

  const visibleFields = fields.filter((f) => Boolean(f.value && f.value.trim().length > 0));

  return (
    <div className="row g-2">
      {visibleFields.map((field) => (
        <DetailRow
          key={field.label}
          label={field.label}
          value={
            field.label === "Certificate Status" ? (
              <span className={record.statusCategory === "verified" ? "text-success" : "text-body"}>
                {field.value}
              </span>
            ) : (
              field.value
            )
          }
        />
      ))}
    </div>
  );
}

export default function VerificationResult({ state }: VerificationResultProps) {
  if (state.status === "idle") {
    return (
      <div
        className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5 d-flex flex-column justify-content-center text-center"
        data-component="VerificationResult"
      >
        <i className="ri-search-eye-line fs-1 text-secondary mb-3" aria-hidden />
        <h3 className="mb-2">Lookup result</h3>
        <p className="small text-secondary mb-0 mx-auto col-md-9">
          Enter a Student ID or Certificate ID and select <strong>Verify</strong> to view the learner&apos;s internship
          completion details sourced from the Briticana record.
        </p>
      </div>
    );
  }

  if (state.status === "loading") {
    return (
      <div
        className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5 d-flex flex-column justify-content-center text-center"
        data-component="VerificationResult"
      >
        <div className="spinner-border text-secondary mb-3 mx-auto" role="status" aria-hidden="true" />
        <h3 className="mb-2">Verifying certificate...</h3>
        <p className="small text-secondary mb-0 mx-auto col-md-9">
          Checking the official Briticana records for the submitted Student ID / Certificate ID.
        </p>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div
        className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5 d-flex flex-column justify-content-center text-center"
        data-component="VerificationResult"
      >
        <i className="ri-error-warning-line fs-1 text-danger mb-3" aria-hidden />
        <h3 className="mb-2">{state.title}</h3>
        <p className="small text-secondary mb-0 mx-auto col-md-9">{state.message}</p>
      </div>
    );
  }

  if (state.status === "invalid" || state.status === "duplicate") {
    return (
      <div
        className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5 d-flex flex-column justify-content-center text-center"
        data-component="VerificationResult"
      >
        <i className="ri-error-warning-line fs-1 text-warning mb-3" aria-hidden />
        <h3 className="mb-2">
          {state.status === "duplicate" ? "Duplicate Certificate ID" : "Invalid Verification ID"}
        </h3>
        <p className="small text-secondary mb-0 mx-auto col-md-9">{state.message}</p>
      </div>
    );
  }

  if (state.status === "not-found") {
    return (
      <div
        className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5 d-flex flex-column justify-content-center text-center"
        data-component="VerificationResult"
      >
        <i className="ri-error-warning-line fs-1 text-warning mb-3" aria-hidden />
        <h3 className="mb-2">Certificate Not Found</h3>
        <p className="small text-secondary mb-0 mx-auto col-md-9">
          We could not find a matching certificate in the official Briticana records. Please check your Student ID or
          Certificate ID and try again.
        </p>
      </div>
    );
  }

  if (state.status === "status-issue") {
    const primary = state.records[0];
    const info = getIssueHeading(primary.statusCategory);

    return (
      <div className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5" data-component="VerificationResult">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-flex justify-content-center align-items-center rounded-circle bg-f7f7f7 flex-shrink-0"
              style={{ width: "56px", height: "56px" }}
            >
              <i className={`${info.iconClass} fs-4`} aria-hidden />
            </div>
            <div>
              <h3 className="mb-1">{info.title}</h3>
              <p className="small text-secondary mb-0">{info.description}</p>
            </div>
          </div>
        </div>

        <div className="d-flex flex-column gap-4 mt-3">
          {state.records.map((record, idx) => (
            <div
              key={`${record.certificateId ?? record.studentId ?? "record"}-${idx}`}
              className={idx > 0 ? "pt-3 border-top" : undefined}
            >
              <div className="d-flex justify-content-end mb-2">
                {getStatusBadge(record.statusCategory, record.certificateStatus ?? "Not Issued")}
              </div>
              <CertificateRecordDetails record={record} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // state.status === "verified"
  return (
    <div className="bg-white rounded-4 shadow-sm h-100 p-4 p-sm-5" data-component="VerificationResult">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex justify-content-center align-items-center rounded-circle bg-f7f7f7 flex-shrink-0"
            style={{ width: "56px", height: "56px" }}
          >
            <i className="ri-shield-check-fill fs-3 text-success" aria-hidden />
          </div>
          <div>
            <h3 className="mb-1">Certificate Verified</h3>
            <p className="small text-secondary mb-0">
              This certificate has been successfully verified against the official Briticana records.
            </p>
          </div>
        </div>
        <span className="badge text-bg-success d-inline-flex align-items-center gap-1 py-2 px-3">
          <i className="ri-checkbox-circle-fill" aria-hidden /> Verified
        </span>
      </div>

      {state.records.length > 1 && (
        <p className="small text-secondary mb-3">
          Multiple certificate records matched this Student ID ({state.records.length} found):
        </p>
      )}

      <div className="d-flex flex-column gap-4">
        {state.records.map((record, idx) => (
          <div
            key={`${record.certificateId ?? record.studentId ?? "record"}-${idx}`}
            className={idx > 0 ? "pt-3 border-top" : undefined}
          >
            {state.records.length > 1 && (
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-semibold text-secondary">
                  Record {idx + 1}
                  {record.certificateId ? ` — ${record.certificateId}` : ""}
                </span>
                {getStatusBadge(
                  record.statusCategory,
                  record.statusCategory === "verified" ? "Verified" : (record.certificateStatus ?? "Not Issued"),
                )}
              </div>
            )}
            <CertificateRecordDetails record={record} />
          </div>
        ))}
      </div>
    </div>
  );
}
