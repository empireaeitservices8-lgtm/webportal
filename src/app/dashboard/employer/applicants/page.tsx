"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  FileText,
  MessageSquare,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { APPLICATION_STATUSES, formatDate } from "@/lib/constants";
import { apiFetch, resolveMediaUrl } from "@/lib/api";

interface ApplicantRow {
  id: string;
  status: string;
  coverNote: string;
  resumeUrl: string | null;
  resumeFileName: string | null;
  licenceUrl: string | null;
  interviewDate: string | null;
  interviewNotes: string | null;
  appliedAt: string;
  job: { id: string; title: string; specialty: string };
  jobSeeker: {
    id: string;
    professionalTitle: string;
    qualification: string;
    yearsOfExperience: number;
    verificationStatus: string;
    resumeUrl: string | null;
    user: {
      id: string;
      fullName: string;
      email: string;
      phone: string | null;
      credentials: Array<{ id: string; title: string; verificationStatus: string }>;
    };
  };
}

function ApplicantsContent() {
  const router = useRouter();
  const sp = useSearchParams();
  const jobIdFilter = sp.get("jobId") || "";

  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [applicants, setApplicants] = useState<ApplicantRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [interviewModal, setInterviewModal] = useState<ApplicantRow | null>(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewNotes, setInterviewNotes] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (jobIdFilter) params.set("jobId", jobIdFilter);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const [me, apps] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch(`/api/applications?${params.toString()}`, { cache: "no-store" }).then(
        (r) => r.json()
      ),
    ]);
    setUser(me.user || null);
    setApplicants(apps.applications || []);
    setLoading(false);
  }, [jobIdFilter, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(
    appId: string,
    status: string,
    extra?: { interviewDate?: string; interviewNotes?: string }
  ) {
    const res = await apiFetch(`/api/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...extra }),
    });
    if (res.ok) {
      setMsg(`Candidate status updated to ${status.replace("_", " ")}.`);
      load();
    }
  }

  async function messageCandidate(recipientId: string) {
    const res = await apiFetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId }),
    });
    const d = await res.json();
    if (res.ok && d.conversationId) {
      router.push(`/dashboard/employer/messages?c=${d.conversationId}`);
    } else {
      setMsg(d.error || "Upgrade your plan to message candidates.");
    }
  }

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || "Employer"}
      userEmail={user?.email || ""}
      subtitle="Candidate Management"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <Users className="h-6 w-6 text-[#2865A5]" />
              Applicant &amp; Candidate Management
            </h1>
            <p className="text-sm text-[#77827C]">
              Review CVs, verify credentials, schedule interviews, and hire candidates.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#E1E9E4] bg-white px-4 py-2 text-xs font-bold"
          >
            <option value="ALL">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        {loading ? (
          <div className="text-sm text-[#77827C]">Loading applicants...</div>
        ) : applicants.length === 0 ? (
          <div className="rounded-3xl border border-[#E1E9E4] bg-white p-10 text-center text-sm text-[#77827C]">
            No applicants found for this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {applicants.map((app) => {
              const badge =
                APPLICATION_STATUSES.find((s) => s.value === app.status) ||
                APPLICATION_STATUSES[0];
              const resumeLink = app.resumeUrl || app.jobSeeker.resumeUrl;
              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/professionals/${app.jobSeeker.id}`}
                          className="text-base font-extrabold text-[#103C2E] hover:text-[#2865A5]"
                        >
                          {app.jobSeeker.user.fullName}
                        </Link>
                        {app.jobSeeker.verificationStatus === "VERIFIED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[10px] font-bold text-[#126B46]">
                            <ShieldCheck className="h-3 w-3" /> Verified
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#2865A5] mt-0.5">
                        Applied for: {app.job.title} •{" "}
                        {app.jobSeeker.professionalTitle} (
                        {app.jobSeeker.yearsOfExperience} yrs exp)
                      </p>
                      <p className="text-xs text-[#77827C] mt-1">
                        Qualification: {app.jobSeeker.qualification || "N/A"} •
                        Applied {formatDate(app.appliedAt)}
                      </p>
                      {app.coverNote && (
                        <p className="mt-2 rounded-xl bg-[#F5F8F6] p-3 text-xs text-[#24352D]">
                          &ldquo;{app.coverNote}&rdquo;
                        </p>
                      )}
                      {app.interviewDate && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                          <Calendar className="h-3.5 w-3.5" />
                          Interview: {formatDate(app.interviewDate)}{" "}
                          {app.interviewNotes && `— ${app.interviewNotes}`}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <Link
                        href={`/professionals/${app.jobSeeker.id}`}
                        className="rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#24352D]"
                      >
                        Full Profile
                      </Link>
                      {resumeLink && (
                        <a
                          href={resolveMediaUrl(resumeLink)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-[#2865A5]/30 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#2865A5]"
                        >
                          <FileText className="h-3.5 w-3.5" /> Resume
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => messageCandidate(app.jobSeeker.user.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#E8F4EE] px-3 py-1.5 text-xs font-bold text-[#126B46]"
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Message
                      </button>
                    </div>
                  </div>

                  {/* Status Workflow Actions */}
                  <div className="pt-3 border-t border-[#E1E9E4] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#77827C]">
                      Update Hiring Stage:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateStatus(app.id, "UNDER_REVIEW")}
                        className="rounded-lg border border-[#E1E9E4] px-2.5 py-1 text-[11px] font-bold hover:bg-blue-50"
                      >
                        Under Review
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(app.id, "SHORTLISTED")}
                        className="rounded-lg bg-[#E8F4EE] px-2.5 py-1 text-[11px] font-bold text-[#126B46]"
                      >
                        Shortlist
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setInterviewModal(app);
                          setInterviewDate("");
                          setInterviewNotes("");
                        }}
                        className="rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800"
                      >
                        Schedule Interview
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(app.id, "HIRED")}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Mark Hired
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(app.id, "REJECTED")}
                        className="rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Schedule Interview Modal */}
        {interviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-w-md w-full rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-extrabold text-[#103C2E]">
                Schedule Interview — {interviewModal.jobSeeker.user.fullName}
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Interview Date &amp; Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Notes / Meeting Link
                  </label>
                  <textarea
                    rows={3}
                    value={interviewNotes}
                    onChange={(e) => setInterviewNotes(e.target.value)}
                    placeholder="Panel interview details or video call link..."
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setInterviewModal(null)}
                    className="rounded-xl border border-[#E1E9E4] px-4 py-2 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateStatus(interviewModal.id, "INTERVIEW", {
                        interviewDate,
                        interviewNotes,
                      });
                      setInterviewModal(null);
                    }}
                    className="rounded-xl bg-[#2865A5] px-4 py-2 text-xs font-bold text-white"
                  >
                    Confirm Interview
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default function EmployerApplicantsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading...</div>}>
      <ApplicantsContent />
    </Suspense>
  );
}

