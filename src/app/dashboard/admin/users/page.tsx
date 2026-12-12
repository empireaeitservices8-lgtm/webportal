"use client";

import { useEffect, useState, useCallback } from "react";
import { Users, ShieldCheck, Ban, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatDate } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isBlocked: boolean;
  createdAt: string;
  jobSeekerProfile: {
    id: string;
    professionalTitle: string;
    specialty: string;
    verificationStatus: string;
  } | null;
  employerProfile: {
    id: string;
    organisationName: string;
    verificationStatus: string;
  } | null;
  subscriptions: Array<{ plan: { name: string } }>;
}

interface ReportRow {
  id: string;
  reason: string;
  details: string;
  status: string;
  createdAt: string;
  reporter: { fullName: string };
  reportedUser: { fullName: string };
}

export default function AdminUsersPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [filterRole, setFilterRole] = useState("ALL");

  const load = useCallback(async () => {
    const [m, u] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/users", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setMe(m.user || null);
    setUsers(u.users || []);
    setReports(u.reports || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleBlock(userId: string) {
    await apiFetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_BLOCK", userId }),
    });
    load();
  }

  async function verifySeeker(userId: string) {
    await apiFetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "VERIFY_JOB_SEEKER",
        userId,
        status: "VERIFIED",
      }),
    });
    load();
  }

  async function resolveReport(reportId: string) {
    await apiFetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "RESOLVE_REPORT", reportId }),
    });
    load();
  }

  const visibleUsers = users.filter((u) =>
    filterRole === "ALL" ? true : u.role === filterRole
  );

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="User Management"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <Users className="h-6 w-6 text-[#126B46]" />
              Users &amp; Job Seeker Verification
            </h1>
            <p className="text-sm text-[#77827C]">
              Manage all registered users, verify professionals, and review safety reports.
            </p>
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="rounded-xl border border-[#E1E9E4] bg-white px-4 py-2 text-xs font-bold"
          >
            <option value="ALL">All Roles</option>
            <option value="JOB_SEEKER">Job Seekers</option>
            <option value="EMPLOYER">Employers</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>

        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E1E9E4] text-[#77827C] uppercase">
                <th className="py-2.5 pr-4">User</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Profile / Verification</th>
                <th className="py-2.5 pr-4">Active Plan</th>
                <th className="py-2.5 pr-4">Joined</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E9E4]">
              {visibleUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-[#24352D]">{u.fullName}</p>
                    <p className="text-[11px] text-[#77827C]">{u.email}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#F5F8F6] px-2.5 py-0.5 text-[10px] font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    {u.jobSeekerProfile ? (
                      <span className="font-semibold">
                        {u.jobSeekerProfile.specialty} •{" "}
                        <span
                          className={
                            u.jobSeekerProfile.verificationStatus === "VERIFIED"
                              ? "text-[#126B46]"
                              : "text-amber-700"
                          }
                        >
                          {u.jobSeekerProfile.verificationStatus}
                        </span>
                      </span>
                    ) : u.employerProfile ? (
                      <span className="font-semibold">
                        {u.employerProfile.organisationName} (
                        {u.employerProfile.verificationStatus})
                      </span>
                    ) : (
                      "Portal Admin"
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    {u.subscriptions[0]?.plan.name || "None"}
                  </td>
                  <td className="py-3 pr-4 text-[#77827C]">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-2">
                      {u.jobSeekerProfile &&
                        u.jobSeekerProfile.verificationStatus !== "VERIFIED" && (
                          <button
                            type="button"
                            onClick={() => verifySeeker(u.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#E8F4EE] px-2.5 py-1 font-bold text-[#126B46]"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" /> Verify
                          </button>
                        )}
                      {u.role !== "ADMIN" && (
                        <button
                          type="button"
                          onClick={() => toggleBlock(u.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${
                            u.isBlocked
                              ? "bg-emerald-600 text-white"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <Ban className="h-3.5 w-3.5" />
                          {u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* User Reports */}
        {reports.length > 0 && (
          <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base font-extrabold text-[#103C2E]">
              User Moderation Reports
            </h2>
            <div className="divide-y divide-[#E1E9E4]">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="py-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#24352D]">
                      {r.reportedUser.fullName} reported by {r.reporter.fullName}
                    </p>
                    <p className="text-[#77827C]">Reason: {r.reason}</p>
                  </div>
                  {r.status === "RESOLVED" ? (
                    <span className="inline-flex items-center gap-1 font-bold text-[#126B46]">
                      <CheckCircle2 className="h-4 w-4" /> Resolved
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => resolveReport(r.id)}
                      className="rounded-lg bg-[#126B46] px-3 py-1 font-bold text-white"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

