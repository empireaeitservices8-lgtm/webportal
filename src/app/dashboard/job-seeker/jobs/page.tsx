"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  Bookmark,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { SPECIALTIES, JOB_TYPES, formatINR, formatJobType } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface JobRow {
  id: string;
  title: string;
  specialty: string;
  jobType: string;
  experienceRequired: string;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  isSaved: boolean;
  hasApplied: boolean;
  employer: { organisationName: string; verificationStatus: string };
}

export default function JobSeekerSearchJobsPage() {
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [jobType, setJobType] = useState("ALL");
  const [location, setLocation] = useState("");
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (specialty !== "All") params.set("specialty", specialty);
    if (jobType !== "ALL") params.set("jobType", jobType);
    if (location) params.set("location", location);
    const res = await apiFetch(`/api/jobs?${params.toString()}`, { cache: "no-store" });
    const d = await res.json();
    setJobs(d.jobs || []);
    setLoading(false);
  }, [q, specialty, jobType, location]);

  useEffect(() => {
    apiFetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUser(d.user));
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  async function toggleSave(job: JobRow) {
    await apiFetch(`/api/jobs/${job.id}/save`, {
      method: job.isSaved ? "DELETE" : "POST",
    });
    setJobs((prev) =>
      prev.map((j) => (j.id === job.id ? { ...j, isSaved: !j.isSaved } : j))
    );
  }

  return (
    <DashboardShell
      role="JOB_SEEKER"
      userName={user?.fullName || "Job Seeker"}
      userEmail={user?.email || ""}
      subtitle="Search Healthcare Jobs"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E]">
            Search Healthcare Jobs
          </h1>
          <p className="text-sm text-[#77827C]">
            Filter verified openings and apply directly using your active plan.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-[#E1E9E4] bg-white p-4">
          <div className="flex items-center gap-2 rounded-xl bg-[#F5F8F6] px-3 py-2">
            <Search className="h-4 w-4 text-[#126B46]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Title or hospital..."
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
          >
            <option value="All">All Specialties</option>
            {SPECIALTIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
          >
            <option value="ALL">All Job Types</option>
            {JOB_TYPES.map((jt) => (
              <option key={jt.value} value={jt.value}>
                {jt.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location..."
            className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
          />
        </div>

        {loading ? (
          <div className="text-sm text-[#77827C]">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-10 text-center text-sm text-[#77827C]">
            No matching healthcare jobs found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="text-base font-bold text-[#24352D] hover:text-[#126B46]"
                      >
                        {job.title}
                      </Link>
                      <p className="text-xs font-semibold text-[#2865A5] flex items-center gap-1 mt-0.5">
                        {job.employer.organisationName}
                        {job.employer.verificationStatus === "VERIFIED" && (
                          <ShieldCheck className="h-3.5 w-3.5 text-[#198754]" />
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSave(job)}
                      className={`rounded-lg border p-2 ${
                        job.isSaved
                          ? "border-[#126B46] bg-[#E8F4EE] text-[#126B46]"
                          : "border-[#E1E9E4] text-[#77827C]"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${job.isSaved ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#77827C]">
                    <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#126B46]">
                      {job.specialty}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-[#2865A5]">
                      {formatJobType(job.jobType)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {job.experienceRequired}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E1E9E4] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#24352D]">
                    {job.salaryMin && job.salaryMax
                      ? `${formatINR(job.salaryMin)} – ${formatINR(job.salaryMax)}`
                      : "Competitive"}
                  </span>
                  <Link
                    href={`/jobs/${job.id}`}
                    className={`rounded-xl px-4 py-2 text-xs font-bold ${
                      job.hasApplied
                        ? "bg-[#E8F4EE] text-[#126B46]"
                        : "bg-[#126B46] text-white"
                    }`}
                  >
                    {job.hasApplied ? "Applied ✓" : "View & Apply"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

