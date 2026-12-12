"use client";

import { useEffect, useState, useCallback } from "react";
import { Briefcase, Check, X, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatDate, formatJobType } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface AdminJobRow {
  id: string;
  title: string;
  specialty: string;
  jobType: string;
  location: string;
  status: string;
  isFeatured: boolean;
  createdAt: string;
  employer: { organisationName: string; verificationStatus: string };
  _count: { applications: number };
}

export default function AdminJobsPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [jobs, setJobs] = useState<AdminJobRow[]>([]);

  const load = useCallback(async () => {
    const [m, j] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/jobs", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setMe(m.user || null);
    setJobs(j.jobs || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(
    jobId: string,
    action: "APPROVE" | "REJECT" | "TOGGLE_FEATURED"
  ) {
    const rejectionReason =
      action === "REJECT"
        ? window.prompt("Enter rejection reason:", "Please clarify qualification requirements.") ||
          "Rejected by Admin"
        : undefined;

    await apiFetch("/api/admin/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, action, rejectionReason }),
    });
    load();
  }

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="Job Post Approvals"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-[#126B46]" />
            Job Postings Approval &amp; Management
          </h1>
          <p className="text-sm text-[#77827C]">
            Every employer job must be approved by Admin before becoming publicly visible.
          </p>
        </div>

        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-[#24352D]">{job.title}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      job.status === "APPROVED"
                        ? "bg-[#E8F4EE] text-[#126B46]"
                        : job.status === "PENDING_APPROVAL"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {job.status.replace("_", " ")}
                  </span>
                  {job.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F2A900]/20 px-2 py-0.5 text-[10px] font-bold text-[#103C2E]">
                      <Sparkles className="h-3 w-3 text-[#F2A900]" /> Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#77827C] mt-1">
                  {job.employer.organisationName} • {job.specialty} •{" "}
                  {formatJobType(job.jobType)} • {job.location} • Posted{" "}
                  {formatDate(job.createdAt)} • {job._count.applications} applicants
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {job.status !== "APPROVED" && (
                  <button
                    type="button"
                    onClick={() => act(job.id, "APPROVE")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {job.status !== "REJECTED" && (
                  <button
                    type="button"
                    onClick={() => act(job.id, "REJECT")}
                    className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => act(job.id, "TOGGLE_FEATURED")}
                  className="rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#24352D]"
                >
                  {job.isFeatured ? "Unfeature" : "Feature"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}

