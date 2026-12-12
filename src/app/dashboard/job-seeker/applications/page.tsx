"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Bookmark, FileText } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { APPLICATION_STATUSES, formatDate, formatJobType } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface ApplicationItem {
  id: string;
  status: string;
  appliedAt: string;
  interviewDate: string | null;
  interviewNotes: string | null;
  job: {
    id: string;
    title: string;
    specialty: string;
    jobType: string;
    location: string;
    employer: { organisationName: string };
  };
}

interface SavedItem {
  id: string;
  job: {
    id: string;
    title: string;
    specialty: string;
    jobType: string;
    location: string;
    employer: { organisationName: string };
  };
}

export default function JobSeekerApplicationsPage() {
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedItem[]>([]);
  const [tab, setTab] = useState<"APPLICATIONS" | "SAVED">("APPLICATIONS");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const [meRes, appRes] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/applications", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setUser(meRes.user || null);
    setApplications(appRes.applications || []);
    setSavedJobs(appRes.savedJobs || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function removeSaved(jobId: string) {
    await apiFetch(`/api/jobs/${jobId}/save`, { method: "DELETE" });
    load();
  }

  return (
    <DashboardShell
      role="JOB_SEEKER"
      userName={user?.fullName || "Job Seeker"}
      userEmail={user?.email || ""}
      subtitle="Applications & Saved Jobs"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              My Applications &amp; Saved Jobs
            </h1>
            <p className="text-sm text-[#77827C]">
              Track every submitted application from Applied through Interview and Hired.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-[#E1E9E4] bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("APPLICATIONS")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
                tab === "APPLICATIONS"
                  ? "bg-[#126B46] text-white"
                  : "text-[#24352D]"
              }`}
            >
              Applications ({applications.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("SAVED")}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
                tab === "SAVED" ? "bg-[#126B46] text-white" : "text-[#24352D]"
              }`}
            >
              Saved Jobs ({savedJobs.length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-sm text-[#77827C]">Loading...</div>
        ) : tab === "APPLICATIONS" ? (
          applications.length === 0 ? (
            <div className="rounded-3xl border border-[#E1E9E4] bg-white p-12 text-center space-y-3">
              <FileText className="mx-auto h-10 w-10 text-[#77827C]/40" />
              <p className="text-sm font-semibold text-[#24352D]">
                No applications submitted yet.
              </p>
              <Link
                href="/dashboard/job-seeker/jobs"
                className="inline-block rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white"
              >
                Search Jobs
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => {
                const badge =
                  APPLICATION_STATUSES.find((s) => s.value === app.status) ||
                  APPLICATION_STATUSES[0];
                return (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/jobs/${app.job.id}`}
                          className="text-base font-bold text-[#24352D] hover:text-[#126B46]"
                        >
                          {app.job.title}
                        </Link>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#77827C] mt-1">
                        {app.job.employer.organisationName} • {app.job.location} •{" "}
                        {formatJobType(app.job.jobType)}
                      </p>
                      {app.interviewDate && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                          <Calendar className="h-3.5 w-3.5" />
                          Interview Scheduled: {formatDate(app.interviewDate)}
                          {app.interviewNotes && ` — ${app.interviewNotes}`}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-[#77827C] sm:text-right">
                      <p>Applied on {formatDate(app.appliedAt)}</p>
                      <Link
                        href={`/jobs/${app.job.id}`}
                        className="mt-1 inline-block font-bold text-[#126B46] hover:underline"
                      >
                        View Job →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : savedJobs.length === 0 ? (
          <div className="rounded-3xl border border-[#E1E9E4] bg-white p-12 text-center space-y-2">
            <Bookmark className="mx-auto h-10 w-10 text-[#77827C]/40" />
            <p className="text-sm text-[#77827C]">No saved jobs yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedJobs.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <Link
                    href={`/jobs/${s.job.id}`}
                    className="text-sm font-bold text-[#24352D] hover:text-[#126B46]"
                  >
                    {s.job.title}
                  </Link>
                  <p className="text-xs text-[#77827C]">
                    {s.job.employer.organisationName} • {s.job.location}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/jobs/${s.job.id}`}
                    className="rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Apply
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeSaved(s.job.id)}
                    className="rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

