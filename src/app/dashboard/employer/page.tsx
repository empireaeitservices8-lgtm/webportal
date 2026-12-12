"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Users,
  CheckCircle2,
  UserCheck,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  Bookmark,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { BarAnalyticsChart } from "@/components/Charts";
import { APPLICATION_STATUSES, formatDate } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import {
  employerService,
  type EmployerDashboardResponse,
} from "@/services/employerService";
import { extractApiError } from "@/lib/apiClient";

export default function EmployerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<EmployerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    employerService
      .getDashboard()
      .then((d) => setData(d))
      .catch((e) => setErr(extractApiError(e, "Unable to load dashboard.")))
      .finally(() => setLoading(false));
  }, []);

  async function handleShortlist(jobSeekerId: string, name: string) {
    setMsg("");
    try {
      await employerService.shortlistCandidate(jobSeekerId);
      setMsg(`${name} has been shortlisted.`);
    } catch (e) {
      setErr(extractApiError(e, "Unable to shortlist candidate."));
    }
  }

  if (loading) {
    return (
      <DashboardShell
        role="EMPLOYER"
        userName={user?.fullName || "Employer"}
        userEmail={user?.email || ""}
      >
        <div className="p-8 text-sm text-[#77827C]">Loading employer dashboard...</div>
      </DashboardShell>
    );
  }

  if (!data) {
    return (
      <DashboardShell
        role="EMPLOYER"
        userName={user?.fullName || "Employer"}
        userEmail={user?.email || ""}
      >
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs font-semibold text-red-700">
          {err || "Could not load employer dashboard data from Python backend."}
        </div>
      </DashboardShell>
    );
  }

  const sub = data.subscription;
  const remainingPosts = sub
    ? sub.plan.jobPostLimit === null
      ? "Unlimited"
      : Math.max(0, sub.plan.jobPostLimit - sub.jobPostsUsed)
    : 0;

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || data.employer.organisationName}
      userEmail={user?.email || ""}
      subtitle={data.employer.organisationName}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              Employer Dashboard
            </h1>
            <p className="text-sm text-[#77827C] flex items-center gap-2 mt-0.5">
              <span>{data.employer.organisationName}</span>
              {data.employer.verificationStatus === "VERIFIED" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#126B46]">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified Organisation
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                  Verification {data.employer.verificationStatus}
                </span>
              )}
            </p>
          </div>
          <Link
            href="/dashboard/employer/post-job"
            className="rounded-xl bg-[#2865A5] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#1e4f82]"
          >
            + Post a Job
          </Link>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        {data.employer.verificationStatus !== "VERIFIED" && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">Organisation Verification Required</p>
              <p className="mt-0.5">
                Your organisation status is{" "}
                <strong>{data.employer.verificationStatus}</strong>. Upload your
                documents under{" "}
                <Link href="/dashboard/employer/profile" className="underline font-bold">
                  Company Profile
                </Link>{" "}
                for admin approval before posting public jobs.
              </p>
            </div>
          </div>
        )}

        {/* Subscription Overview */}
        <div className="rounded-3xl bg-gradient-to-r from-[#2865A5] to-[#103C2E] p-6 text-white shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <CreditCard className="h-6 w-6 text-[#F2A900]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Current Subscription
                </p>
                <h2 className="mt-1 text-xl font-extrabold">
                  {sub
                    ? `${sub.plan.name} Plan (${sub.status})`
                    : "No Active Employer Plan"}
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-blue-100">
                  <span>
                    Expiry Date:{" "}
                    <strong>{sub ? formatDate(sub.endDate) : "—"}</strong>
                  </span>
                  <span>
                    Remaining Job Posts: <strong>{remainingPosts}</strong>
                  </span>
                </div>
              </div>
            </div>
            <Link
              href="/plans?tab=EMPLOYER"
              className="rounded-xl bg-[#F2A900] px-5 py-2.5 text-xs font-extrabold text-[#103C2E] hover:bg-amber-400"
            >
              {sub ? "Upgrade Plan" : "Choose Employer Plan"}
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Active Jobs",
              value: data.stats.activeJobs,
              icon: Briefcase,
              color: "bg-blue-50 text-[#2865A5]",
            },
            {
              label: "Applicants",
              value: data.stats.totalApplicants,
              icon: Users,
              color: "bg-[#E8F4EE] text-[#126B46]",
            },
            {
              label: "Shortlisted",
              value: data.stats.shortlisted,
              icon: CheckCircle2,
              color: "bg-amber-50 text-amber-700",
            },
            {
              label: "Hired",
              value: data.stats.hired,
              icon: UserCheck,
              color: "bg-emerald-50 text-emerald-700",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#77827C]">{s.label}</span>
                  <div className={`rounded-xl p-2 ${s.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#24352D]">
                  {s.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Recent Applicants + Weekly Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#103C2E]">
                Recent Applicants
              </h2>
              <Link
                href="/dashboard/employer/applicants"
                className="text-xs font-bold text-[#2865A5] hover:underline"
              >
                Manage All →
              </Link>
            </div>

            {data.recentApplicants.length === 0 ? (
              <div className="rounded-2xl bg-[#F5F8F6] p-8 text-center text-xs text-[#77827C]">
                No applicants received yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
                      <th className="py-2.5 pr-3">Candidate</th>
                      <th className="py-2.5 pr-3">Applied Job</th>
                      <th className="py-2.5 pr-3">Experience</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1E9E4]">
                    {data.recentApplicants.map((app) => {
                      const badge =
                        APPLICATION_STATUSES.find((s) => s.value === app.status) ||
                        APPLICATION_STATUSES[0];
                      return (
                        <tr key={app.id}>
                          <td className="py-3 pr-3 font-bold text-[#24352D]">
                            {app.jobSeeker.user.fullName}
                          </td>
                          <td className="py-3 pr-3 text-[#77827C]">
                            {app.job.title}
                          </td>
                          <td className="py-3 pr-3 text-[#24352D] font-semibold">
                            {app.jobSeeker.yearsOfExperience ?? 0} yrs
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.color}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/professionals/${app.jobSeeker.id}`}
                                className="rounded-lg bg-blue-50 px-2.5 py-1 font-bold text-[#2865A5] hover:bg-[#2865A5] hover:text-white transition"
                              >
                                View Profile
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  handleShortlist(
                                    app.jobSeeker.id,
                                    app.jobSeeker.user.fullName
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-[#E8F4EE] px-2.5 py-1 font-bold text-[#126B46] hover:bg-[#126B46] hover:text-white transition"
                              >
                                <Bookmark className="h-3 w-3" /> Shortlist
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Applications Per Week Recharts */}
          <div className="lg:col-span-5 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-extrabold text-[#103C2E] flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-[#2865A5]" />
                Applications Per Week
              </h2>
              <span className="text-[11px] font-semibold text-[#77827C]">
                W1 – W6
              </span>
            </div>
            <p className="text-xs text-[#77827C] mb-3">
              Weekly candidate application volume from backend analytics
            </p>
            <BarAnalyticsChart data={data.weeklyAnalytics} color="#2865A5" />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
