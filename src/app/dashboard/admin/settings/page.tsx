"use client";

import { useEffect, useState } from "react";
import { Settings, Save, Megaphone } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface SettingRow {
  key: string;
  value: string;
  description: string;
}

export default function AdminSettingsPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [annTitle, setAnnTitle] = useState("");
  const [annMsg, setAnnMsg] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/settings", { cache: "no-store" }).then((r) => r.json()),
    ]).then(([m, s]) => {
      setMe(m.user || null);
      setSettings(s.settings || []);
    });
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    if (res.ok) setFeedback("Portal settings saved successfully.");
  }

  async function broadcastAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        announcementTitle: annTitle,
        announcementMessage: annMsg,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setAnnTitle("");
      setAnnMsg("");
      setFeedback(`Announcement sent to ${d.broadcasted} portal users.`);
    }
  }

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="Portal Settings & Announcements"
    >
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <Settings className="h-6 w-6 text-[#103C2E]" />
            Portal Settings &amp; Announcements
          </h1>
          <p className="text-sm text-[#77827C]">
            Configure moderation policies, verification rules, and send global notifications.
          </p>
        </div>

        {feedback && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {feedback}
          </div>
        )}

        <form
          onSubmit={saveSettings}
          className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-extrabold text-[#103C2E]">
            Global Configuration
          </h2>
          <div className="space-y-3">
            {settings.map((s, idx) => (
              <div
                key={s.key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl bg-[#F5F8F6] p-4"
              >
                <div>
                  <p className="text-xs font-bold text-[#24352D]">{s.key}</p>
                  <p className="text-[11px] text-[#77827C]">{s.description}</p>
                </div>
                <input
                  type="text"
                  value={s.value}
                  onChange={(e) => {
                    const next = [...settings];
                    next[idx] = { ...s, value: e.target.value };
                    setSettings(next);
                  }}
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-1.5 text-xs font-semibold sm:w-56"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#126B46] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Save className="h-4 w-4" /> Save Settings
            </button>
          </div>
        </form>

        <form
          onSubmit={broadcastAnnouncement}
          className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-extrabold text-[#103C2E] flex items-center gap-2">
            <Megaphone className="h-4.5 w-4.5 text-[#F2A900]" />
            Broadcast Admin Announcement
          </h2>
          <input
            type="text"
            required
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement Title"
            className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-xs"
          />
          <textarea
            rows={3}
            required
            value={annMsg}
            onChange={(e) => setAnnMsg(e.target.value)}
            placeholder="Announcement message to notify all Job Seekers and Employers..."
            className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#F2A900] px-5 py-2.5 text-xs font-extrabold text-[#103C2E]"
          >
            Send Announcement Notification
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}

