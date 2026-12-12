"use client";

import { useEffect, useState, useCallback } from "react";
import { Newspaper, Calendar, Check, X, Pin, Sparkles, Bell, Archive, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { formatDate, formatNewsCategory, formatEventCategory } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface AdminNews {
  id: string;
  title: string;
  category: string;
  status: string;
  isPinned: boolean;
  viewsCount: number;
  createdAt: string;
  author: { fullName: string };
}

interface AdminEvent {
  id: string;
  title: string;
  category: string;
  venue: string;
  eventDate: string;
  status: string;
  isFeatured: boolean;
  organiser: { fullName: string };
  _count: { registrations: number };
}

export default function AdminNewsEventsPage() {
  const [me, setMe] = useState<{ fullName: string; email: string } | null>(null);
  const [news, setNews] = useState<AdminNews[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [tab, setTab] = useState<"NEWS" | "EVENTS">("NEWS");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [m, ne] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/admin/news-events", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setMe(m.user || null);
    setNews(ne.news || []);
    setEvents(ne.events || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function actNews(
    id: string,
    action: "APPROVE" | "REJECT" | "TOGGLE_PIN"
  ) {
    await apiFetch("/api/admin/news-events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "NEWS", id, action }),
    });
    load();
  }

  async function actEvent(
    id: string,
    action: "APPROVE" | "REJECT" | "TOGGLE_FEATURED" | "ARCHIVE" | "SEND_REMINDERS"
  ) {
    const res = await apiFetch("/api/admin/news-events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "EVENT", id, action }),
    });
    const d = await res.json();
    if (action === "SEND_REMINDERS" && res.ok) {
      setMsg(`Event reminder notifications sent to ${d.remindersSent} attendees.`);
    }
    load();
  }

  async function removeItem(kind: "NEWS" | "EVENT", id: string) {
    await apiFetch(`/api/admin/news-events?kind=${kind}&id=${id}`, {
      method: "DELETE",
    });
    load();
  }

  return (
    <DashboardShell
      role="ADMIN"
      userName={me?.fullName || "Admin"}
      userEmail={me?.email || ""}
      subtitle="News Moderation & Events Management"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              News Moderation &amp; Events Management
            </h1>
            <p className="text-sm text-[#77827C]">
              Moderate subscriber news articles, approve events, feature highlights, and send reminders.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-[#E1E9E4] bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("NEWS")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold ${
                tab === "NEWS" ? "bg-[#103C2E] text-white" : "text-[#24352D]"
              }`}
            >
              <Newspaper className="h-3.5 w-3.5" /> News ({news.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("EVENTS")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold ${
                tab === "EVENTS" ? "bg-[#103C2E] text-white" : "text-[#24352D]"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" /> Events ({events.length})
            </button>
          </div>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        {tab === "NEWS" ? (
          <div className="space-y-3">
            {news.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-[#24352D]">{n.title}</h2>
                    <span className="rounded-full bg-[#E8F4EE] px-2 py-0.5 text-[10px] font-bold text-[#126B46]">
                      {formatNewsCategory(n.category)}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {n.status}
                    </span>
                    {n.isPinned && (
                      <span className="text-[10px] font-bold text-[#F2A900]">
                        Pinned
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#77827C] mt-1">
                    By {n.author.fullName} • {formatDate(n.createdAt)} • {n.viewsCount} views
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {n.status !== "PUBLISHED" && (
                    <button
                      type="button"
                      onClick={() => actNews(n.id, "APPROVE")}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {n.status !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => actNews(n.id, "REJECT")}
                      className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => actNews(n.id, "TOGGLE_PIN")}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold"
                  >
                    <Pin className="h-3.5 w-3.5" /> {n.isPinned ? "Unpin" : "Pin"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem("NEWS", n.id)}
                    className="p-1.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-[#24352D]">{ev.title}</h2>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#2865A5]">
                      {formatEventCategory(ev.category)}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {ev.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#77827C] mt-1">
                    {ev.venue} • {formatDate(ev.eventDate)} •{" "}
                    {ev._count.registrations} registered • By {ev.organiser.fullName}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {ev.status === "PENDING_APPROVAL" && (
                    <>
                      <button
                        type="button"
                        onClick={() => actEvent(ev.id, "APPROVE")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => actEvent(ev.id, "REJECT")}
                        className="inline-flex items-center gap-1 rounded-xl bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => actEvent(ev.id, "TOGGLE_FEATURED")}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#F2A900]" />
                    {ev.isFeatured ? "Unfeature" : "Feature"}
                  </button>
                  <button
                    type="button"
                    onClick={() => actEvent(ev.id, "SEND_REMINDERS")}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#E8F4EE] px-3 py-1.5 text-xs font-bold text-[#126B46]"
                  >
                    <Bell className="h-3.5 w-3.5" /> Send Reminders
                  </button>
                  {ev.status === "PUBLISHED" && (
                    <button
                      type="button"
                      onClick={() => actEvent(ev.id, "ARCHIVE")}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#77827C]"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeItem("EVENT", ev.id)}
                    className="p-1.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}


