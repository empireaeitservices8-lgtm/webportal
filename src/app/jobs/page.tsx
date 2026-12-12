"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  Bookmark,
  SlidersHorizontal,
  Building2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { SPECIALTIES, JOB_TYPES, formatINR, formatJobType, formatDate } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface JobItem {
  id: string;
  title: string;
  specialty: string;
  jobType: string;
  experienceRequired: string;
  qualification: string;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  createdAt: string;
  isFeatured: boolean;
  isSaved: boolean;
  hasApplied: boolean;
  employer: {
    organisationName: string;
    organisationType: string;
    verificationStatus: string;
  };
}

function JobsContent() {
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [specialty, setSpecialty] = useState(searchParams.get("specialty") || "All");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [jobType, setJobType] = useState(searchParams.get("jobType") || "ALL");
  const [minExp, setMinExp] = useState(searchParams.get("minExp") || "0");
  const [qualification, setQualification] = useState("");
  const [employer, setEmployer] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (specialty !== "All") params.set("specialty", specialty);
      if (location) params.set("location", location);
      if (jobType !== "ALL") params.set("jobType", jobType);
      if (Number(minExp) > 0) params.set("minExp", minExp);
      if (qualification) params.set("qualification", qualification);
      if (employer) params.set("employer", employer);
      if (verifiedOnly) params.set("verifiedOnly", "true");
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "9");

      const res = await apiFetch(`/api/jobs?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load jobs");
      const data = await res.json();
      setJobs(data.jobs || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      setJobs([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [q, specialty, location, jobType, minExp, qualification, employer, verifiedOnly, sort, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  async function toggleSave(job: JobItem) {
    setFeedback("");
    const res = await apiFetch(`/api/jobs/${job.id}/save`, {
      method: job.isSaved ? "DELETE" : "POST",
    });
    if (res.status === 401) {
      setFeedback("Please log in as a Job Seeker to save jobs.");
      return;
    }
    if (res.ok) {
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, isSaved: !j.isSaved } : j))
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#103C2E]">
          Healthcare Job Listing &amp; Search
        </h1>
        <p className="mt-1 text-sm text-[#77827C]">
          Search verified medical, nursing, laboratory, pharmacy, and allied health openings.
        </p>
      </div>

      {feedback && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 flex items-center justify-between">
          <span>{feedback}</span>
          <Link href="/login" className="underline font-bold">
            Login →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#24352D] flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#126B46]" />
                Filters
              </h2>
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setSpecialty("All");
                  setLocation("");
                  setJobType("ALL");
                  setMinExp("0");
                  setQualification("");
                  setEmployer("");
                  setVerifiedOnly(false);
                  setPage(1);
                }}
                className="text-xs font-semibold text-[#126B46] hover:underline"
              >
                Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#24352D] mb-1">
                Specialty
              </label>
              <select
                value={specialty}
                onChange={(e) => {
                  setSpecialty(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
              >
                <option value="All">All Specialties</option>
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#24352D] mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="City or state"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#24352D] mb-1">
                Job Type
              </label>
              <select
                value={jobType}
                onChange={(e) => {
                  setJobType(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
              >
                <option value="ALL">All Job Types</option>
                {JOB_TYPES.map((jt) => (
                  <option key={jt.value} value={jt.value}>
                    {jt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#24352D] mb-1">
                Min Experience (Years)
              </label>
              <select
                value={minExp}
                onChange={(e) => {
                  setMinExp(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
              >
                <option value="0">Any Experience</option>
                <option value="1">1+ Years</option>
                <option value="2">2+ Years</option>
                <option value="3">3+ Years</option>
                <option value="5">5+ Years</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#24352D] mb-1">
                Qualification
              </label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => {
                  setQualification(e.target.value);
                  setPage(1);
                }}
                placeholder="MBBS, MD, B.Sc Nursing..."
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#24352D] mb-1">
                Employer / Organisation
              </label>
              <input
                type="text"
                value={employer}
                onChange={(e) => {
                  setEmployer(e.target.value);
                  setPage(1);
                }}
                placeholder="Hospital or Lab name"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#24352D] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => {
                  setVerifiedOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-[#E1E9E4] text-[#126B46]"
              />
              Verified Employers Only
            </label>
          </div>
        </aside>

        {/* Results Panel */}
        <div className="lg:col-span-9 space-y-5">
          {/* Top Search & Sort Bar */}
          <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#E1E9E4] bg-white p-3.5 shadow-xs">
            <div className="flex-1 flex items-center gap-2 rounded-xl bg-[#F5F8F6] px-3.5 py-2">
              <Search className="h-4 w-4 text-[#126B46]" />
              <input
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by job title, specialty, or hospital..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#77827C] whitespace-nowrap">
                {total} jobs found
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="newest">Newest / Featured</option>
                <option value="salary_desc">Highest Salary</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {/* Job List */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-48 rounded-2xl border border-[#E1E9E4] bg-white p-5 animate-pulse"
                />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E9E4] bg-white p-12 text-center">
              <Building2 className="mx-auto h-10 w-10 text-[#77827C]/50" />
              <h3 className="mt-3 text-base font-bold text-[#24352D]">
                No matching healthcare jobs found
              </h3>
              <p className="mt-1 text-xs text-[#77827C]">
                Try adjusting your specialty, location, or experience filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs transition hover:border-[#198754] hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2865A5]/10 text-[#2865A5] font-extrabold text-xs">
                          {job.employer.organisationName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <Link
                            href={`/jobs/${job.id}`}
                            className="text-base font-bold text-[#24352D] hover:text-[#126B46]"
                          >
                            {job.title}
                          </Link>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2865A5]">
                            <span>{job.employer.organisationName}</span>
                            {job.employer.verificationStatus === "VERIFIED" && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E8F4EE] px-2 py-0.5 text-[10px] font-bold text-[#126B46]">
                                <ShieldCheck className="h-3 w-3" />
                                Verified
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSave(job)}
                        aria-label="Save Job"
                        className={`rounded-lg border p-2 transition ${
                          job.isSaved
                            ? "border-[#126B46] bg-[#E8F4EE] text-[#126B46]"
                            : "border-[#E1E9E4] text-[#77827C] hover:text-[#126B46]"
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${job.isSaved ? "fill-current" : ""}`}
                        />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#77827C]">
                      <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#126B46]">
                        {job.specialty}
                      </span>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-[#2865A5]">
                        {formatJobType(job.jobType)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {job.experienceRequired}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E1E9E4] flex items-center justify-between gap-2">
                    <div>
                      {job.salaryMin && job.salaryMax ? (
                        <p className="text-xs font-bold text-[#24352D]">
                          {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}
                        </p>
                      ) : (
                        <p className="text-xs text-[#77827C]">Salary disclosed on interview</p>
                      )}
                      <p className="text-[11px] text-[#77827C]">
                        Posted {formatDate(job.createdAt)}
                      </p>
                    </div>

                    <Link
                      href={`/jobs/${job.id}`}
                      className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                        job.hasApplied
                          ? "bg-[#E8F4EE] text-[#126B46]"
                          : "bg-[#126B46] text-white hover:bg-[#103C2E]"
                      }`}
                    >
                      {job.hasApplied ? "Applied ✓" : "Apply"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs font-bold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="text-xs font-semibold text-[#77827C]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs font-bold disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1">
        <Suspense fallback={<div className="p-10 text-center text-sm">Loading jobs...</div>}>
          <JobsContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}

