"use client";

import { useState } from "react";
import { Lock, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/authService";
import { extractApiError } from "@/lib/apiClient";

export default function EmployerSettingsPage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    if (newPassword !== confirmPassword) {
      setErr("New passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      const res = await authService.changePassword({
        currentPassword,
        newPassword,
      });
      setMsg(res.message || "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setErr(extractApiError(error, "Unable to change password."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || "Employer"}
      userEmail={user?.email || ""}
      subtitle="Employer Account Settings"
    >
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E]">
            Account Settings
          </h1>
          <p className="text-sm text-[#77827C]">
            Manage your employer login credentials and security settings.
          </p>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-extrabold text-[#103C2E] flex items-center gap-2">
            <Lock className="h-4.5 w-4.5 text-[#2865A5]" />
            Change Password
          </h2>

          {err && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {err}
            </div>
          )}
          {msg && (
            <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-2.5 text-xs font-bold text-[#126B46] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> {msg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-sm outline-none focus:border-[#2865A5]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-sm outline-none focus:border-[#2865A5]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-sm outline-none focus:border-[#2865A5]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#2865A5] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1e4f82] disabled:opacity-60"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}

