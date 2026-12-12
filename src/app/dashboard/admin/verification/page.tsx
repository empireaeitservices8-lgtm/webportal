"use client";

import { useEffect, useState, useCallback } from "react";
import { ShieldCheck, FileText, Check, X, Eye } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { VERIFICATION_BADGE, formatDate } from "@/lib/constants";
import { apiFetch, resolveMediaUrl } from "@/lib/api";

interface CredRow {
  id: string;
  docType: string;
  title: string;
  issuer: string;
  documentNumber: string;
  fileUrl: string;
  fileName: string;
  verificationStatus: keyof typeof VERIFICATION_BADGE;
  rejectionReason: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
    jobSeekerProfile?: { professionalTitle: string; specialty: string } | null;
    employerProfile?: { organisationName: string } | null;
  };
}

export default function AdminVerificationPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [credentials, setCredentials] = useState<CredRow[]>([]);
  const [filterStatus, setFilterStatus] = useState("ALL");

  const load = useCallback(async () => {
    const [m, v] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/verification", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setMe(m.user || null);
    setCredentials(v.credentials || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateCredential(
    credentialId: string,
    status: "UNDER_REVIEW" | "VERIFIED" | "REJECTED"
  ) {
    const rejectionReason =
      status === "REJECTED"
        ? window.prompt("Provide rejection reason for the applicant:", "Document illegible or expired.") ||
          "Invalid credential document"
        : undefined;

    await apiFetch("/api/admin/verification", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credentialId, status, rejectionReason }),
    });
    load();
  }

  const filtered = credentials.filter((c) =>
    filterStatus === "ALL" ? true : c.verificationStatus === filterStatus
  );

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="Credential Verification Center"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-[#126B46]" />
              Credential Verification Queue
            </h1>
            <p className="text-sm text-[#77827C]">
              Preview uploaded licences, council registrations, and certificates before granting Verified status.
            </p>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-[#E1E9E4] bg-white px-4 py-2 text-xs font-bold"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="space-y-3">
          {filtered.map((cred) => {
            const badge = VERIFICATION_BADGE[cred.verificationStatus];
            return (
              <div
                key={cred.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <FileText className="h-4 w-4 text-[#126B46]" />
                    <h2 className="text-sm font-bold text-[#24352D]">{cred.title}</h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.color}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#77827C]">
                    Submitted by <strong>{cred.user.fullName}</strong> (
                    {cred.user.employerProfile?.organisationName ||
                      cred.user.jobSeekerProfile?.professionalTitle ||
                      cred.user.role}
                    ) • Type: {cred.docType} • Issuer: {cred.issuer || "N/A"} • #
                    {cred.documentNumber || "N/A"} • {formatDate(cred.createdAt)}
                  </p>
                  {cred.rejectionReason && (
                    <p className="text-xs font-semibold text-red-600">
                      Rejection Reason: {cred.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={resolveMediaUrl(cred.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#24352D]"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview File
                  </a>
                  {cred.verificationStatus === "PENDING" && (
                    <button
                      type="button"
                      onClick={() => updateCredential(cred.id, "UNDER_REVIEW")}
                      className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#2865A5]"
                    >
                      Under Review
                    </button>
                  )}
                  {cred.verificationStatus !== "VERIFIED" && (
                    <button
                      type="button"
                      onClick={() => updateCredential(cred.id, "VERIFIED")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> Verify
                    </button>
                  )}
                  {cred.verificationStatus !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => updateCredential(cred.id, "REJECTED")}
                      className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardShell>
  );
}

