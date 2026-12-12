"use client";

import { useEffect, useState, useCallback } from "react";
import { CreditCard, Plus, Edit3, X } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatINR, formatDate } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface PlanObj {
  id: string;
  name: string;
  targetRole: "JOB_SEEKER" | "EMPLOYER";
  price: number;
  durationDays: number;
  durationLabel: string;
  applicationLimit: number | null;
  jobPostLimit: number | null;
  features: string[];
  canChat: boolean;
  canPostNews: boolean;
  canTalentSearch: boolean;
  isPopular: boolean;
  isActive: boolean;
}

interface SubRow {
  id: string;
  status: string;
  endDate: string;
  user: {
    fullName: string;
    role: string;
    employerProfile?: { organisationName: string } | null;
  };
  plan: { name: string; price: number };
}

export default function AdminSubscriptionsPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [summary, setSummary] = useState({
    totalSubscriptions: 0,
    employers: 0,
    jobSeekers: 0,
    amountCollected: 0,
  });
  const [plans, setPlans] = useState<PlanObj[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubRow[]>([]);
  const [editingPlan, setEditingPlan] = useState<Partial<PlanObj> | null>(null);
  const [featuresText, setFeaturesText] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [m, s] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/subscriptions", { cache: "no-store" }).then((r) =>
        r.json()
      ),
    ]);
    setMe(m.user || null);
    if (s.summary) setSummary(s.summary);
    setPlans(s.plans || []);
    setSubscriptions(s.subscriptions || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openPlanModal(plan?: PlanObj) {
    if (plan) {
      setEditingPlan({ ...plan });
      setFeaturesText(plan.features.join("\n"));
    } else {
      setEditingPlan({
        name: "",
        targetRole: "JOB_SEEKER",
        price: 499,
        durationDays: 30,
        durationLabel: "1 month",
        applicationLimit: 15,
        jobPostLimit: null,
        canChat: true,
        canPostNews: true,
        canTalentSearch: false,
        isPopular: false,
        isActive: true,
      });
      setFeaturesText("15 job applications\nChat and news posts");
    }
  }

  async function savePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPlan) return;
    const isEdit = Boolean(editingPlan.id);
    const res = await apiFetch("/api/admin/subscriptions", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editingPlan,
        features: featuresText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    });
    if (res.ok) {
      setEditingPlan(null);
      setMsg(
        "Subscription plan saved! Changes are live on the public Subscription Plans page."
      );
      load();
    }
  }

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="Subscription & Plan Management"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-[#F2A900]" />
              Subscription Management
            </h1>
            <p className="text-sm text-[#77827C]">
              Monitor active/expiring/expired subscriptions and dynamically manage plans &amp; pricing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openPlanModal()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" /> Add New Plan
          </button>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-5">
            <p className="text-xs font-bold text-[#77827C]">Total Subscriptions</p>
            <p className="mt-2 text-3xl font-extrabold text-[#24352D]">
              {summary.totalSubscriptions}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-5">
            <p className="text-xs font-bold text-[#77827C]">Employers</p>
            <p className="mt-2 text-3xl font-extrabold text-[#2865A5]">
              {summary.employers}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-5">
            <p className="text-xs font-bold text-[#77827C]">Job Seekers</p>
            <p className="mt-2 text-3xl font-extrabold text-[#126B46]">
              {summary.jobSeekers}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-5">
            <p className="text-xs font-bold text-[#77827C]">Amount Collected</p>
            <p className="mt-2 text-3xl font-extrabold text-[#F2A900]">
              {formatINR(summary.amountCollected)}
            </p>
          </div>
        </div>

        {/* Manage Plans */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-[#103C2E]">
            Manage Subscription Plans
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plans.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/50 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-[#24352D]">
                      {p.name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        p.targetRole === "EMPLOYER"
                          ? "bg-blue-50 text-[#2865A5]"
                          : "bg-[#E8F4EE] text-[#126B46]"
                      }`}
                    >
                      {p.targetRole}
                    </span>
                  </div>
                  <p className="mt-1 text-lg font-extrabold text-[#126B46]">
                    {formatINR(p.price)}{" "}
                    <span className="text-xs font-normal text-[#77827C]">
                      / {p.durationLabel}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] text-[#77827C]">
                    Status: <strong>{p.isActive ? "Active" : "Inactive"}</strong>
                    {p.isPopular ? " • Popular" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openPlanModal(p)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#E1E9E4] bg-white py-1.5 text-xs font-bold text-[#24352D] hover:border-[#126B46]"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit Plan
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* All Subscriptions Table */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs overflow-x-auto">
          <h2 className="text-base font-extrabold text-[#103C2E] mb-4">
            All Subscriptions
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
                <th className="py-2.5 pr-4">Subscriber</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Plan</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5 pr-4">Expiry</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E9E4]">
              {subscriptions.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 font-bold text-[#24352D]">
                    {s.user.employerProfile?.organisationName || s.user.fullName}
                  </td>
                  <td className="py-3 pr-4 text-[#77827C]">{s.user.role}</td>
                  <td className="py-3 pr-4 font-semibold">{s.plan.name}</td>
                  <td className="py-3 pr-4 font-bold">{formatINR(s.plan.price)}</td>
                  <td className="py-3 pr-4 text-[#77827C]">{formatDate(s.endDate)}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        s.status === "ACTIVE"
                          ? "bg-[#E8F4EE] text-[#126B46]"
                          : s.status === "EXPIRING"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add/Edit Plan Modal */}
        {editingPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#103C2E]">
                  {editingPlan.id ? "Edit Plan" : "Create Subscription Plan"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={savePlan} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Plan Name *</label>
                    <input
                      type="text"
                      required
                      value={editingPlan.name || ""}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Target Role</label>
                    <select
                      disabled={Boolean(editingPlan.id)}
                      value={editingPlan.targetRole || "JOB_SEEKER"}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          targetRole: e.target.value as "JOB_SEEKER" | "EMPLOYER",
                        })
                      }
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2"
                    >
                      <option value="JOB_SEEKER">JOB_SEEKER</option>
                      <option value="EMPLOYER">EMPLOYER</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      value={editingPlan.price ?? 0}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Duration Days</label>
                    <input
                      type="number"
                      required
                      value={editingPlan.durationDays ?? 30}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          durationDays: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Duration Label</label>
                    <input
                      type="text"
                      value={editingPlan.durationLabel || ""}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          durationLabel: e.target.value,
                        })
                      }
                      placeholder="e.g. 3 months"
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">
                      {editingPlan.targetRole === "EMPLOYER"
                        ? "Job Post Limit (empty=Unlimited)"
                        : "Application Limit (empty=Unlimited)"}
                    </label>
                    <input
                      type="number"
                      value={
                        editingPlan.targetRole === "EMPLOYER"
                          ? editingPlan.jobPostLimit ?? ""
                          : editingPlan.applicationLimit ?? ""
                      }
                      onChange={(e) => {
                        const val =
                          e.target.value === "" ? null : Number(e.target.value);
                        setEditingPlan(
                          editingPlan.targetRole === "EMPLOYER"
                            ? { ...editingPlan, jobPostLimit: val }
                            : { ...editingPlan, applicationLimit: val }
                        );
                      }}
                      className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">
                    Plan Benefits (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3"
                  />
                </div>

                <div className="flex flex-wrap gap-4 font-semibold">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPlan.canChat)}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, canChat: e.target.checked })
                      }
                    />
                    Allow Chat
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPlan.canTalentSearch)}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          canTalentSearch: e.target.checked,
                        })
                      }
                    />
                    Talent Search
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPlan.isPopular)}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          isPopular: e.target.checked,
                        })
                      }
                    />
                    Popular Badge
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPlan.isActive)}
                      onChange={(e) =>
                        setEditingPlan({
                          ...editingPlan,
                          isActive: e.target.checked,
                        })
                      }
                    />
                    Active
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#126B46] py-2.5 text-sm font-bold text-white"
                >
                  Save Plan
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

