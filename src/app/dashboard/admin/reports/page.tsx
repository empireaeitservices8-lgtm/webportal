"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { BarAnalyticsChart } from "@/components/Charts";
import { formatINR } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface ReportsPayload {
  kpis: {
    activeSubscriptions: number;
    amountCollected: number;
    expiringSoon: number;
    pendingApprovalsCount: number;
  };
  analytics: {
    totalUsers: number;
    totalJobSeekers: number;
    totalEmployers: number;
    verifiedProfessionals: number;
    verifiedEmployers: number;
    activeJobs: number;
    totalApplications: number;
    successfulHires: number;
    activeSubscriptions: number;
    expiredSubscriptions: number;
  };
  monthlyRevenue: Array<{ label: string; value: number }>;
  planStats: Array<{
    id: string;
    name: string;
    price: number;
    subscribersCount: number;
    revenue: number;
  }>;
}

export default function AdminReportsPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [data, setData] = useState<ReportsPayload | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/overview", { cache: "no-store" }).then((r) => r.json()),
    ]).then(([m, ov]) => {
      setMe(m.user || null);
      setData(ov);
    });
  }, []);

  if (!data) {
    return (
      <DashboardShell
        role="ADMIN"
        userName={me?.fullName || "Admin"}
        userEmail={me?.email || ""}
      >
        <div className="p-8 text-sm text-[#77827C]">Loading reports...</div>
      </DashboardShell>
    );
  }

  const a = data.analytics;
  const metrics = [
    { label: "Total Registered Users", value: a.totalUsers },
    { label: "Total Job Seekers", value: a.totalJobSeekers },
    { label: "Total Employers", value: a.totalEmployers },
    { label: "Verified Professionals", value: a.verifiedProfessionals },
    { label: "Verified Employers", value: a.verifiedEmployers },
    { label: "Active Job Listings", value: a.activeJobs },
    { label: "Total Applications", value: a.totalApplications },
    { label: "Successful Hires", value: a.successfulHires },
    { label: "Pending Approvals", value: data.kpis.pendingApprovalsCount },
    { label: "Active Subscriptions", value: a.activeSubscriptions },
    { label: "Expired Subscriptions", value: a.expiredSubscriptions },
    { label: "Total Revenue Collected", value: formatINR(data.kpis.amountCollected) },
  ];

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="Reports & Analytics"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-[#F2A900]" />
            Portal Reports &amp; Analytics
          </h1>
          <p className="text-sm text-[#77827C]">
            Real-time database statistics across users, verification, jobs, hires, and revenue.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-[#E1E9E4] bg-white p-4 shadow-xs"
            >
              <p className="text-xs font-bold text-[#77827C]">{m.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-[#103C2E]">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-[#103C2E] mb-3">
              Monthly Revenue (June – November)
            </h2>
            <BarAnalyticsChart
              data={data.monthlyRevenue}
              color="#126B46"
              valuePrefix="₹"
            />
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs overflow-x-auto">
            <h2 className="text-base font-extrabold text-[#103C2E] mb-3">
              Plan-Wise Subscription Statistics
            </h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Price</th>
                  <th className="py-2 pr-3">Subscribers</th>
                  <th className="py-2">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E9E4]">
                {data.planStats.map((ps) => (
                  <tr key={ps.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#24352D]">
                      {ps.name}
                    </td>
                    <td className="py-2.5 pr-3">{formatINR(ps.price)}</td>
                    <td className="py-2.5 pr-3 font-bold">{ps.subscribersCount}</td>
                    <td className="py-2.5 font-extrabold text-[#126B46]">
                      {formatINR(ps.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

