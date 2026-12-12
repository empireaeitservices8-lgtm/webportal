"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Send, Archive, XCircle, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatDate, formatJobType } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface EmployerJob {
  id: string;
  title: string;
  specialty: string;
  jobType: string;
  location: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  _count: { applications: number };
}

export default function EmployerMyJobsPage() {
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [jobs, setJobs] = useState<EmployerJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    const [me, j] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/jobs?mine=true", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setUser(me.user || null);
    setJobs(j.jobs || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function jobAction(
    id: string,
    action: "SUBMIT_FOR_APPROVAL" | "CLOSE" | "ARCHIVE"
  ) {
    setMsg("");
    const res = await apiFetch(`/api/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const d = await res.json();
    if (!res.ok) setMsg(d.error || "Action failed.");
    else load();
  }

  async function deleteJob(id: string) {
    await apiFetch(`/api/jobs/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || "Employer"}
      userEmail={user?.email || ""}
      subtitle="Manage Job Postings"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-[#2865A5]" />
              My Jobs
            </h1>
            <p className="text-sm text-[#77827C]">
              Manage drafts, track Admin approval status, and close or archive postings.
            </p>
          </div>
          <Link
            href="/dashboard/employer/post-job"
            className="rounded-xl bg-[#2865A5] px-4 py-2 text-xs font-bold text-white"
          >
            + Post New Job
          </Link>
        </div>

        {msg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="text-sm text-[#77827C]">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="rounded-3xl border border-[#E1E9E4] bg-white p-10 text-center text-sm text-[#77827C]">
            You haven&apos;t created any jobs yet.
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#24352D]">
                      {job.title}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        job.status === "APPROVED"
                          ? "bg-[#E8F4EE] text-[#126B46]"
                          : job.status === "PENDING_APPROVAL"
                          ? "bg-amber-50 text-amber-800"
                          : job.status === "REJECTED"
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-[#77827C] mt-1">
                    {job.specialty} • {formatJobType(job.jobType)} • {job.location}{" "}
                    • Posted {formatDate(job.createdAt)} •{" "}
                    <strong>{job._count.applications} applicants</strong>
                  </p>
                  {job.rejectionReason && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      Rejection Reason: {job.rejectionReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/employer/applicants?jobId=${job.id}`}
                    className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#2865A5]"
                  >
                    Applicants ({job._count.applications})
                  </Link>
                  {(job.status === "DRAFT" || job.status === "REJECTED") && (
                    <button
                      type="button"
                      onClick={() => jobAction(job.id, "SUBMIT_FOR_APPROVAL")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Send className="h-3 w-3" /> Submit
                    </button>
                  )}
                  {job.status === "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => jobAction(job.id, "CLOSE")}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#24352D]"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Close
                    </button>
                  )}
                  {job.status !== "ARCHIVED" && (
                    <button
                      type="button"
                      onClick={() => jobAction(job.id, "ARCHIVE")}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#77827C]"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  )}
                  {job.status === "DRAFT" && (
                    <button
                      type="button"
                      onClick={() => deleteJob(job.id)}
                      className="rounded-xl p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

