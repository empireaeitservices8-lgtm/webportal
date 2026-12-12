"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CreditCard,
  IndianRupee,
  Clock,
  ShieldAlert,
  Check,
  X,
  BarChart3,
  Activity,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { BarAnalyticsChart } from "@/components/Charts";
import { formatINR, formatDate } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";
import { adminService } from "@/services/adminService";
import { extractApiError } from "@/lib/apiClient";

interface AdminOverview {
  kpis: {
    activeSubscriptions: number;
    amountCollected: number;
    expiringSoon: number;
    pendingApprovalsCount: number;
  };
  monthlyRevenue: Array<{ label: string; value: number }>;
  pendingApprovals: Array<{
    id: string;
    approvalType: "Employer" | "Job Post" | "Licence" | "Certificates";
    name: string;
    subtitle: string;
    submittedDate: string;
  }>;
  recentActivity?: Array<{
    id: string;
    title: string;
    description: string;
    timestamp: string;
  }>;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const ov = await adminService.getOverview();
      setData(ov);
    } catch (e) {
      setErr(extractApiError(e, "Unable to load admin overview."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleQuickDecision(
    item: AdminOverview["pendingApprovals"][0],
    approve: boolean
  ) {
    setMsg("");
    try {
      if (item.approvalType === "Employer") {
        await adminService.decideEmployer({
          employerId: item.id,
          decision: approve ? "APPROVE" : "REJECT",
          rejectionReason: approve ? undefined : "Rejected via Admin Dashboard",
        });
      } else if (item.approvalType === "Job Post") {
        await adminService.updateJob({
          jobId: item.id,
          action: approve ? "APPROVE" : "REJECT",
          rejectionReason: approve ? undefined : "Rejected via Admin Dashboard",
        });
      } else {
        await adminService.updateVerification({
          credentialId: item.id,
          status: approve ? "VERIFIED" : "REJECTED",
          rejectionReason: approve ? undefined : "Document rejected by Admin",
        });
      }
      setMsg(
        `${item.approvalType} "${item.name}" ${approve ? "approved" : "rejected"}.`
      );
      load();
    } catch (e) {
      setErr(extractApiError(e));
    }
  }

  if (loading) {
    return (
      <DashboardShell
        role="ADMIN"
        userName={user?.fullName || "Admin"}
        userEmail={user?.email || ""}
      >
        <div className="p-8 text-sm text-[#77827C]">Loading Admin Panel...</div>
      </DashboardShell>
    );
  }

  if (!data) {
    return (
      <DashboardShell
        role="ADMIN"
        userName={user?.fullName || "Admin"}
        userEmail={user?.email || ""}
      >
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs font-semibold text-red-700">
          {err || "Unable to fetch admin overview from Python backend."}
        </div>
      </DashboardShell>
    );
  }

  const pendingEmployers = data.pendingApprovals.filter(
    (p) => p.approvalType === "Employer"
  );
  const pendingJobs = data.pendingApprovals.filter(
    (p) => p.approvalType === "Job Post"
  );
  const pendingLicences = data.pendingApprovals.filter(
    (p) => p.approvalType === "Licence" || p.approvalType === "Certificates"
  );

  return (
    <DashboardShell
      role="ADMIN"
      userName={user?.fullName || "Admin"}
      userEmail={user?.email || ""}
      subtitle="Admin Control Panel"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              Admin Dashboard
            </h1>
            <p className="text-sm text-[#77827C]">
              Monitor subscriptions, revenue analytics, pending approvals, and recent activity.
            </p>
          </div>
          <Link
            href="/dashboard/admin/reports"
            className="rounded-xl bg-[#F2A900] px-4 py-2 text-xs font-extrabold text-[#103C2E] hover:bg-amber-400"
          >
            View Reports &amp; Analytics →
          </Link>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Active Subscriptions",
              value: data.kpis.activeSubscriptions,
              icon: CreditCard,
              color: "bg-[#E8F4EE] text-[#126B46]",
            },
            {
              label: "Amount Collected",
              value: formatINR(data.kpis.amountCollected),
              icon: IndianRupee,
              color: "bg-amber-50 text-[#F2A900]",
            },
            {
              label: "Expiring Soon",
              value: data.kpis.expiringSoon,
              icon: Clock,
              color: "bg-blue-50 text-[#2865A5]",
            },
            {
              label: "Pending Approvals",
              value: data.kpis.pendingApprovalsCount,
              icon: ShieldAlert,
              color: "bg-red-50 text-red-600",
            },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#77827C]">{k.label}</span>
                  <div className={`rounded-xl p-2 ${k.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#24352D]">
                  {k.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Revenue Chart + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-extrabold text-[#103C2E] flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-[#F2A900]" />
                Revenue Analytics
              </h2>
              <span className="text-[11px] font-semibold text-[#77827C]">
                Monthly Revenue (INR)
              </span>
            </div>
            <BarAnalyticsChart
              data={data.monthlyRevenue}
              color="#126B46"
              valuePrefix="₹"
            />
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-[#103C2E] mb-4 flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-[#2865A5]" />
              Recent Activity
            </h2>
            {!data.recentActivity || data.recentActivity.length === 0 ? (
              <p className="text-xs text-[#77827C]">
                Recent portal events and moderation actions from the backend will appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentActivity.slice(0, 6).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl bg-[#F5F8F6] p-3 text-xs"
                  >
                    <p className="font-bold text-[#24352D]">{act.title}</p>
                    <p className="text-[#77827C] mt-0.5">{act.description}</p>
                    <p className="text-[10px] text-[#77827C] mt-1">
                      {formatDate(act.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pending Queues: Employers, Jobs, Licences */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[
            {
              title: "Pending Employer Approvals",
              items: pendingEmployers,
              href: "/dashboard/admin/employers",
            },
            {
              title: "Pending Job Approvals",
              items: pendingJobs,
              href: "/dashboard/admin/jobs",
            },
            {
              title: "Pending Licence Verifications",
              items: pendingLicences,
              href: "/dashboard/admin/verification",
            },
          ].map((col) => (
            <div
              key={col.title}
              className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#103C2E]">
                  {col.title} ({col.items.length})
                </h3>
                <Link
                  href={col.href}
                  className="text-xs font-bold text-[#126B46] hover:underline"
                >
                  Manage →
                </Link>
              </div>
              {col.items.length === 0 ? (
                <p className="text-xs text-[#77827C]">No pending items.</p>
              ) : (
                <div className="space-y-2.5">
                  {col.items.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#F5F8F6] p-3 text-xs space-y-2"
                    >
                      <div>
                        <p className="font-bold text-[#24352D]">{item.name}</p>
                        <p className="text-[11px] text-[#77827C]">
                          {item.subtitle} • {formatDate(item.submittedDate)}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickDecision(item, true)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#126B46] px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          <Check className="h-3 w-3" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickDecision(item, false)}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700"
                        >
                          <X className="h-3 w-3" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
