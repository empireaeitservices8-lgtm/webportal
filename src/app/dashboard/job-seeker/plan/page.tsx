"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CreditCard, CheckCircle2, Receipt } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatINR, formatDate } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface SubState {
  activeSubscription: {
    id: string;
    status: string;
    startDate: string;
    endDate: string;
    applicationsUsed: number;
    plan: {
      id: string;
      name: string;
      price: number;
      durationLabel: string;
      applicationLimit: number | null;
      featuresJson: string;
    };
  } | null;
  transactions: Array<{
    id: string;
    amount: number;
    paymentMethod: string;
    paymentReference: string;
    maskedMethodInfo: string;
    status: string;
    receiptNumber: string | null;
    createdAt: string;
    plan: { name: string };
  }>;
}

export default function JobSeekerPlanPage() {
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [subState, setSubState] = useState<SubState | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/subscriptions/me", { cache: "no-store" }).then((r) => r.json()),
    ]).then(([me, sub]) => {
      setUser(me.user || null);
      setSubState(sub);
    });
  }, []);

  const active = subState?.activeSubscription;

  return (
    <DashboardShell
      role="JOB_SEEKER"
      userName={user?.fullName || "Job Seeker"}
      userEmail={user?.email || ""}
      subtitle="My Subscription Plan & Payments"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              My Plan &amp; Billing History
            </h1>
            <p className="text-sm text-[#77827C]">
              Manage your active subscription, application quota, and payment receipts.
            </p>
          </div>
          <Link
            href="/plans"
            className="rounded-xl bg-[#126B46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#103C2E]"
          >
            {active ? "Upgrade / Renew Plan" : "Choose a Plan"}
          </Link>
        </div>

        {/* Active Plan Card */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
          {active ? (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-bold text-[#126B46]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {active.status}
                </span>
                <h2 className="text-xl font-extrabold text-[#103C2E]">
                  {active.plan.name} Plan ({formatINR(active.plan.price)} /{" "}
                  {active.plan.durationLabel})
                </h2>
                <p className="text-xs text-[#77827C]">
                  Active from {formatDate(active.startDate)} until{" "}
                  <strong>{formatDate(active.endDate)}</strong>
                </p>
              </div>
              <div className="rounded-2xl bg-[#F5F8F6] p-4 text-xs min-w-[220px]">
                <p className="font-bold text-[#24352D]">Application Usage</p>
                <p className="mt-1 text-lg font-extrabold text-[#126B46]">
                  {active.applicationsUsed} /{" "}
                  {active.plan.applicationLimit === null
                    ? "Unlimited"
                    : active.plan.applicationLimit}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CreditCard className="h-8 w-8 text-[#F2A900]" />
                <div>
                  <p className="text-sm font-bold text-[#24352D]">
                    No active Job Seeker subscription
                  </p>
                  <p className="text-xs text-[#77827C]">
                    Purchase Basic (₹299), Standard (₹799), or Premium (₹2,499) to apply for jobs.
                  </p>
                </div>
              </div>
              <Link
                href="/plans"
                className="rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white"
              >
                Browse Plans
              </Link>
            </div>
          )}
        </div>

        {/* Transaction History */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-[#103C2E] mb-4 flex items-center gap-2">
            <Receipt className="h-4.5 w-4.5 text-[#126B46]" />
            Payment Transaction History
          </h2>
          {!subState?.transactions.length ? (
            <p className="text-xs text-[#77827C]">No payment transactions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
                    <th className="py-2.5 pr-4">Receipt</th>
                    <th className="py-2.5 pr-4">Plan</th>
                    <th className="py-2.5 pr-4">Method</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E1E9E4]">
                  {subState.transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 pr-4 font-mono">
                        {tx.receiptNumber || tx.paymentReference}
                      </td>
                      <td className="py-3 pr-4 font-bold">{tx.plan.name}</td>
                      <td className="py-3 pr-4 text-[#77827C]">
                        {tx.maskedMethodInfo || tx.paymentMethod}
                      </td>
                      <td className="py-3 pr-4 font-bold">
                        {formatINR(tx.amount)}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            tx.status === "SUCCESS"
                              ? "bg-[#E8F4EE] text-[#126B46]"
                              : tx.status === "FAILED"
                              ? "bg-red-50 text-red-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 text-[#77827C]">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

