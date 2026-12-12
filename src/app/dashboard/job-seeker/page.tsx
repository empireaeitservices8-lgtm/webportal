"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Calendar,
  Bookmark,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Circle,
} from "lucide-react";
import { RoleDashboardGuard } from "@/components/RoleDashboardGuard";
import { apiFetch } from "@/lib/api";
import { APPLICATION_STATUSES, formatDate } from "@/lib/constants";

interface DashboardState {
  user: { fullName: string };
  profile: {
    id: string;
    professionalTitle: string;
    professionalCategory: string;
    verificationStatus: string;
  };
  profileStrength: {
    percentage: number;
    checks: Array<{ key: string; label: string; done: boolean }>;
  };
  subscription: {
    status: string;
    endDate: string;
    applicationsUsed: number;
    plan: { name: string; applicationLimit: number | null };
  } | null;
  applications: Array<{
    id: string;
    status: string;
    appliedAt: string;
    job: {
      id: string;
      title: string;
      employer: { organisationName: string };
    };
  }>;
  savedCount: number;
}

export default function JobSeekerDashboardPage() {
  const [state, setState] = useState<DashboardState | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/job-seeker/profile").then((r) => (r.ok ? r.json() : null)),
      apiFetch("/api/subscriptions/me").then((r) => (r.ok ? r.json() : null)),
      apiFetch("/api/applications").then((r) => (r.ok ? r.json() : null)),
    ]).then(([prof, sub, apps]) => {
      if (!prof) return;
      setState({
        user: prof.user,
        profile: prof.profile,
        profileStrength: prof.profileStrength,
        subscription: sub?.activeSubscription || null,
        applications: apps?.applications || [],
        savedCount: (apps?.savedJobs || []).length,
      });
    });
  }, []);

  const totalApplications = state?.applications.length || 0;
  const shortlistedCount =
    state?.applications.filter((a) => a.status === "SHORTLISTED").length || 0;
  const interviewCount =
    state?.applications.filter((a) => a.status === "INTERVIEW").length || 0;

  const sub = state?.subscription;
  const remainingApps = sub
    ? sub.plan.applicationLimit === null
      ? "Unlimited"
      : Math.max(0, sub.plan.applicationLimit - sub.applicationsUsed)
    : 0;

  return (
    <RoleDashboardGuard
      requiredRole="JOB_SEEKER"
      subtitle={state ? `Welcome back, ${state.user.fullName}` : "Job Seeker Portal"}
    >
      {!state ? (
        <div className="p-8 text-sm text-[#77827C]">Loading dashboard...</div>
      ) : (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[#103C2E]">
                Job Seeker Dashboard
              </h1>
              <p className="text-sm text-[#77827C] flex items-center gap-2 mt-0.5">
                <span>
                  {state.profile.professionalTitle ||
                    state.profile.professionalCategory}
                </span>
                {state.profile.verificationStatus === "VERIFIED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#126B46]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                    Verification {state.profile.verificationStatus}
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/professionals/${state.profile.id}`}
                className="rounded-xl border border-[#E1E9E4] bg-white px-4 py-2 text-xs font-bold text-[#24352D] hover:border-[#198754]"
              >
                View Public Portfolio
              </Link>
              <Link
                href="/dashboard/job-seeker/jobs"
                className="rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white hover:bg-[#103C2E]"
              >
                Search Jobs
              </Link>
            </div>
          </div>

          {/* Subscription Summary */}
          <div className="rounded-3xl border border-[#198754]/25 bg-gradient-to-r from-[#126B46] to-[#103C2E] p-6 text-white shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <CreditCard className="h-6 w-6 text-[#F2A900]" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                    Subscription Summary
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold">
                    {sub
                      ? `${sub.plan.name} Plan (${sub.status})`
                      : "No Active Paid Plan"}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-emerald-100">
                    <span>
                      Expiry Date:{" "}
                      <strong>{sub ? formatDate(sub.endDate) : "—"}</strong>
                    </span>
                    <span>
                      Remaining Applications: <strong>{remainingApps}</strong>
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href="/plans"
                className="rounded-xl bg-[#F2A900] px-5 py-2.5 text-xs font-extrabold text-[#103C2E] hover:bg-amber-400 transition"
              >
                {sub ? "Renew / Upgrade" : "Choose a Plan"}
              </Link>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total Applications",
                value: totalApplications,
                icon: FileText,
                color: "bg-[#E8F4EE] text-[#126B46]",
              },
              {
                label: "Shortlisted",
                value: shortlistedCount,
                icon: CheckCircle2,
                color: "bg-emerald-50 text-emerald-700",
              },
              {
                label: "Interviews",
                value: interviewCount,
                icon: Calendar,
                color: "bg-amber-50 text-amber-700",
              },
              {
                label: "Saved Jobs",
                value: state.savedCount,
                icon: Bookmark,
                color: "bg-blue-50 text-[#2865A5]",
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#77827C]">
                      {stat.label}
                    </span>
                    <div className={`rounded-xl p-2 ${stat.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-[#24352D]">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Recent Applications + Profile Strength */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-[#103C2E]">
                  Recent Applications
                </h2>
                <Link
                  href="/dashboard/job-seeker/applications"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#126B46] hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {state.applications.length === 0 ? (
                <div className="rounded-2xl bg-[#F5F8F6] p-8 text-center text-xs text-[#77827C]">
                  You haven&apos;t applied to any jobs yet.{" "}
                  <Link
                    href="/dashboard/job-seeker/jobs"
                    className="font-bold text-[#126B46] underline"
                  >
                    Browse healthcare jobs
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
                        <th className="py-2.5 pr-4 font-bold">Job</th>
                        <th className="py-2.5 pr-4 font-bold">Employer</th>
                        <th className="py-2.5 pr-4 font-bold">Status</th>
                        <th className="py-2.5 font-bold">Applied Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E1E9E4]">
                      {state.applications.slice(0, 6).map((app) => {
                        const badge =
                          APPLICATION_STATUSES.find((s) => s.value === app.status) ||
                          APPLICATION_STATUSES[0];
                        return (
                          <tr key={app.id}>
                            <td className="py-3 pr-4 font-bold text-[#24352D]">
                              <Link
                                href={`/jobs/${app.job.id}`}
                                className="hover:text-[#126B46]"
                              >
                                {app.job.title}
                              </Link>
                            </td>
                            <td className="py-3 pr-4 text-[#77827C]">
                              {app.job.employer.organisationName}
                            </td>
                            <td className="py-3 pr-4">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.color}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3 text-[#77827C]">
                              {formatDate(app.appliedAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-extrabold text-[#103C2E]">
                    Profile Strength
                  </h2>
                  <span className="text-sm font-extrabold text-[#126B46]">
                    {state.profileStrength.percentage}%
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#E8F4EE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#198754] transition-all"
                    style={{ width: `${state.profileStrength.percentage}%` }}
                  />
                </div>

                <ul className="mt-5 space-y-3">
                  {state.profileStrength.checks.map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#24352D]">
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 text-[#198754]" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-300" />
                        )}
                        {item.label}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          item.done ? "text-[#126B46]" : "text-amber-600"
                        }`}
                      >
                        {item.done ? "Done" : "Pending"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {state.profileStrength.percentage < 100 && (
                <div className="mt-5 rounded-2xl bg-[#F5F8F6] p-3.5 text-xs text-[#77827C] flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-[#F2A900] shrink-0 mt-0.5" />
                  <span>
                    Complete all verification items to unlock your Verified
                    Professional badge.
                  </span>
                </div>
              )}

              <Link
                href="/dashboard/job-seeker/profile"
                className="mt-5 block w-full rounded-xl bg-[#E8F4EE] py-2.5 text-center text-xs font-bold text-[#126B46] hover:bg-[#126B46] hover:text-white transition"
              >
                Update Profile &amp; Credentials
              </Link>
            </div>
          </div>
        </div>
      )}
    </RoleDashboardGuard>
  );
}
