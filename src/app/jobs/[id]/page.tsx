"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Clock,
  ShieldCheck,
  Bookmark,
  GraduationCap,
  Calendar,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatINR, formatJobType, formatDate } from "@/lib/constants";
import { jobService } from "@/services/jobService";
import { applicationService } from "@/services/applicationService";
import { extractApiError } from "@/lib/apiClient";
import { useAuth } from "@/contexts/AuthContext";
import type { JobListing } from "@/types";

export default function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, subscription } = useAuth();
  const [job, setJob] = useState<JobListing | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [canApplyBackend, setCanApplyBackend] = useState<boolean | undefined>(
    undefined
  );
  const [eligibilityReason, setEligibilityReason] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [applicantName, setApplicantName] = useState("");
  const [applicantEmail, setApplicantEmail] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [licenceFile, setLicenceFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (user) {
      setApplicantName(user.fullName || "");
      setApplicantEmail(user.email || "");
    }
  }, [user]);

  useEffect(() => {
    jobService
      .getById(id)
      .then((data) => {
        setJob(data.job || null);
        setIsSaved(Boolean(data.isSaved));
        setApplied(Boolean(data.existingApplication));
        setCanApplyBackend(data.canApply);
        setEligibilityReason(data.applyEligibilityReason || null);
      })
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  const hasActiveSubscription =
    canApplyBackend !== undefined
      ? canApplyBackend
      : Boolean(
          subscription &&
            (subscription.status === "ACTIVE" || subscription.status === "EXPIRING")
        );

  async function toggleSave() {
    if (!job) return;
    try {
      if (isSaved) await jobService.unsaveJob(job.id);
      else await jobService.saveJob(job.id);
      setIsSaved(!isSaved);
    } catch {
      setError("Please sign in as a Job Seeker to save jobs.");
    }
  }

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!job) return;
    setError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const fd = new FormData();
      fd.append("fullName", applicantName);
      fd.append("email", applicantEmail);
      fd.append("coverNote", coverNote);
      if (resumeFile) fd.append("resume", resumeFile);
      if (licenceFile) fd.append("licence", licenceFile);

      await applicationService.apply(job.id, fd);
      setApplied(true);
      setSuccessMsg(
        "Application submitted successfully! Track your status in the Applications dashboard."
      );
    } catch (err) {
      setError(extractApiError(err, "Unable to submit application."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#126B46] hover:underline mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Healthcare Jobs
        </Link>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 border border-[#E1E9E4] text-center text-sm text-[#77827C]">
            Loading job details...
          </div>
        ) : !job ? (
          <div className="rounded-3xl bg-white p-10 border border-[#E1E9E4] text-center">
            <h1 className="text-xl font-bold text-[#24352D]">Job not found</h1>
            <Link href="/jobs" className="mt-3 inline-block text-sm font-bold text-[#126B46]">
              Browse available jobs →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Details */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 sm:p-8 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2865A5]/10 text-[#2865A5] font-extrabold text-lg">
                      {job.employer.organisationName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h1 className="text-2xl font-extrabold text-[#103C2E]">
                        {job.title}
                      </h1>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#2865A5]">
                        <span>{job.employer.organisationName}</span>
                        {job.employer.verificationStatus === "VERIFIED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-xs font-bold text-[#126B46]">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Verified Employer
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={toggleSave}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      isSaved
                        ? "border-[#126B46] bg-[#E8F4EE] text-[#126B46]"
                        : "border-[#E1E9E4] bg-white text-[#24352D] hover:border-[#198754]"
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
                    {isSaved ? "Saved" : "Save Job"}
                  </button>
                </div>

                {/* Job Summary Grid */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-[#F5F8F6] p-3.5">
                    <p className="text-[11px] font-semibold text-[#77827C]">Specialty</p>
                    <p className="mt-1 text-xs font-bold text-[#126B46]">
                      {job.specialty}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F6] p-3.5">
                    <p className="text-[11px] font-semibold text-[#77827C]">Job Type</p>
                    <p className="mt-1 text-xs font-bold text-[#24352D]">
                      {formatJobType(job.jobType)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F6] p-3.5">
                    <p className="text-[11px] font-semibold text-[#77827C]">Shift</p>
                    <p className="mt-1 text-xs font-bold text-[#24352D]">
                      {job.shift || "Rotational / Day Shift"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F6] p-3.5">
                    <p className="text-[11px] font-semibold text-[#77827C]">Location</p>
                    <p className="mt-1 text-xs font-bold text-[#24352D] flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#126B46]" />
                      {job.location}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F6] p-3.5">
                    <p className="text-[11px] font-semibold text-[#77827C]">Experience</p>
                    <p className="mt-1 text-xs font-bold text-[#24352D] flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#126B46]" />
                      {job.experienceRequired}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F5F8F6] p-3.5">
                    <p className="text-[11px] font-semibold text-[#77827C]">Salary Range</p>
                    <p className="mt-1 text-xs font-bold text-[#126B46]">
                      {job.salaryMin && job.salaryMax
                        ? `${formatINR(job.salaryMin)} – ${formatINR(job.salaryMax)}`
                        : "Competitive"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <h2 className="text-base font-bold text-[#103C2E] mb-2">
                      Job Description
                    </h2>
                    <p className="text-sm text-[#24352D] leading-relaxed whitespace-pre-line">
                      {job.description}
                    </p>
                  </div>

                  {job.qualification && (
                    <div>
                      <h2 className="text-base font-bold text-[#103C2E] mb-2 flex items-center gap-2">
                        <GraduationCap className="h-4.5 w-4.5 text-[#126B46]" />
                        Required Qualification
                      </h2>
                      <p className="text-sm text-[#24352D]">{job.qualification}</p>
                    </div>
                  )}

                  {job.requirements && (
                    <div>
                      <h2 className="text-base font-bold text-[#103C2E] mb-2">
                        Requirements &amp; Licences
                      </h2>
                      <p className="text-sm text-[#24352D] whitespace-pre-line">
                        {job.requirements}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-[#E1E9E4] text-xs text-[#77827C]">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      Closing Date: {formatDate(job.applicationDeadline)}
                    </span>
                    <span>Total Applicants: {job._count?.applications ?? 0}</span>
                  </div>
                </div>
              </div>

              {/* About Employer */}
              <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                <h2 className="text-base font-bold text-[#103C2E]">
                  About {job.employer.organisationName}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#2865A5]">
                  {job.employer.organisationType} • {job.employer.city}{" "}
                  {job.employer.state}
                </p>
                <p className="mt-3 text-sm text-[#77827C] leading-relaxed">
                  {job.employer.description ||
                    "Verified healthcare organisation on D5 Connect."}
                </p>
              </div>
            </div>

            {/* Application Form */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-[#103C2E]">
                  Apply for this Role
                </h2>
                <p className="mt-1 text-xs text-[#77827C]">
                  Active paid Job Seeker subscription required to apply.
                </p>

                {error && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                    {error.toLowerCase().includes("plan") && (
                      <Link
                        href="/plans"
                        className="inline-block rounded-lg bg-[#126B46] px-3 py-1.5 text-white font-bold"
                      >
                        Purchase / Renew Plan →
                      </Link>
                    )}
                  </div>
                )}

                {successMsg && (
                  <div className="mt-4 rounded-xl border border-[#198754]/30 bg-[#E8F4EE] p-3 text-xs font-bold text-[#126B46]">
                    {successMsg}
                  </div>
                )}

                {applied ? (
                  <div className="mt-5 rounded-2xl border border-[#198754]/30 bg-[#E8F4EE] p-5 text-center space-y-2">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-[#126B46]" />
                    <p className="text-sm font-bold text-[#126B46]">
                      Application Submitted
                    </p>
                    <Link
                      href="/dashboard/job-seeker/applications"
                      className="mt-2 inline-block rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white"
                    >
                      Track Application
                    </Link>
                  </div>
                ) : user && user.role !== "JOB_SEEKER" ? (
                  <div className="mt-5 rounded-2xl bg-[#F5F8F6] p-4 text-xs text-[#77827C]">
                    You are signed in as <strong>{user.role}</strong>. Please use a
                    Job Seeker account to apply.
                  </div>
                ) : !user ? (
                  <div className="mt-5 space-y-3">
                    <Link
                      href={`/login?redirect=/jobs/${job.id}`}
                      className="block w-full rounded-xl bg-[#126B46] py-3 text-center text-sm font-bold text-white hover:bg-[#103C2E]"
                    >
                      Login to Apply
                    </Link>
                    <Link
                      href="/register"
                      className="block w-full rounded-xl border border-[#E1E9E4] py-3 text-center text-sm font-bold text-[#24352D] hover:border-[#198754]"
                    >
                      Register as Job Seeker
                    </Link>
                  </div>
                ) : !hasActiveSubscription ? (
                  <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3 text-xs text-amber-900">
                    <p className="font-bold">Subscription Required</p>
                    <p>
                      {eligibilityReason ||
                        "An active paid Job Seeker subscription plan is required to apply for jobs."}
                    </p>
                    <Link
                      href="/plans"
                      className="inline-block rounded-xl bg-[#126B46] px-4 py-2 font-bold text-white"
                    >
                      Purchase or Renew Plan →
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="mt-5 space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#24352D] mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#24352D] mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={applicantEmail}
                        onChange={(e) => setApplicantEmail(e.target.value)}
                        className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs outline-none focus:border-[#198754]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#24352D] mb-1">
                        Resume Upload *
                      </label>
                      <label className="flex items-center justify-between rounded-xl border border-dashed border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2.5 text-xs cursor-pointer hover:border-[#198754]">
                        <span className="flex items-center gap-2 truncate text-[#24352D]">
                          <Upload className="h-4 w-4 text-[#126B46] shrink-0" />
                          {resumeFile ? resumeFile.name : "Upload Resume (PDF/DOC)"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="hidden"
                          onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#24352D] mb-1">
                        Licence Upload
                      </label>
                      <label className="flex items-center justify-between rounded-xl border border-dashed border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2.5 text-xs cursor-pointer hover:border-[#198754]">
                        <span className="flex items-center gap-2 truncate text-[#24352D]">
                          <Upload className="h-4 w-4 text-[#126B46] shrink-0" />
                          {licenceFile ? licenceFile.name : "Upload Licence (PDF/Image)"}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          className="hidden"
                          onChange={(e) => setLicenceFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#24352D] mb-1">
                        Cover Note
                      </label>
                      <textarea
                        rows={3}
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        placeholder="Highlight your clinical experience and availability..."
                        className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs outline-none focus:border-[#198754] focus:bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-[#126B46] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#103C2E] disabled:opacity-60"
                    >
                      {submitting ? "Submitting..." : "Apply Now"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
