"use client";

import { useEffect, useState, useCallback } from "react";
import { Building2, Check, X, FileText } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { VERIFICATION_BADGE } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface EmployerRow {
  id: string;
  organisationName: string;
  organisationType: string;
  contactPerson: string;
  city: string;
  registrationNumber: string;
  verificationStatus: keyof typeof VERIFICATION_BADGE;
  rejectionReason: string | null;
  _count: { jobs: number };
  user: {
    email: string;
    credentials: Array<{
      id: string;
      title: string;
      fileUrl: string;
      fileName: string;
    }>;
  };
}

export default function AdminEmployersPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [employers, setEmployers] = useState<EmployerRow[]>([]);

  const load = useCallback(async () => {
    const [m, e] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/employers", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setMe(m.user || null);
    setEmployers(e.employers || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function decide(employerId: string, decision: "APPROVE" | "REJECT") {
    const rejectionReason =
      decision === "REJECT"
        ? window.prompt("Enter rejection reason:", "Please provide valid clinical registration.") ||
          "Incomplete verification documentation"
        : undefined;

    await apiFetch("/api/admin/employers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employerId, decision, rejectionReason }),
    });
    load();
  }

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="Employer Verification"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <Building2 className="h-6 w-6 text-[#2865A5]" />
            Employers &amp; Organisation Verification
          </h1>
          <p className="text-sm text-[#77827C]">
            Verify hospitals, clinics, diagnostic labs, and healthcare agencies before they post jobs.
          </p>
        </div>

        <div className="space-y-4">
          {employers.map((emp) => {
            const badge = VERIFICATION_BADGE[emp.verificationStatus];
            return (
              <div
                key={emp.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#24352D]">
                      {emp.organisationName}
                    </h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.color}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#77827C]">
                    {emp.organisationType} • Contact: {emp.contactPerson} ({emp.user.email}) • Reg #:{" "}
                    {emp.registrationNumber || "N/A"} • {emp._count.jobs} jobs
                  </p>
                  {emp.user.credentials.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {emp.user.credentials.map((doc) => (
                        <a
                          key={doc.id}
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#2865A5]"
                        >
                          <FileText className="h-3 w-3" /> {doc.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {emp.verificationStatus !== "VERIFIED" && (
                    <button
                      type="button"
                      onClick={() => decide(emp.id, "APPROVE")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> Verify Organisation
                    </button>
                  )}
                  {emp.verificationStatus !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => decide(emp.id, "REJECT")}
                      className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700"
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

