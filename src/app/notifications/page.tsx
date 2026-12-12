"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatDate } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface Notif {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await apiFetch("/api/notifications", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setItems(d.notifications || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function markAll() {
    await apiFetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    load();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <Bell className="h-6 w-6 text-[#126B46]" />
            Notification History
          </h1>
          <button
            type="button"
            onClick={markAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-8 border border-[#E1E9E4] text-sm text-[#77827C]">
            Loading notifications...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 border border-[#E1E9E4] text-center text-sm text-[#77827C]">
            You have no notifications.
          </div>
        ) : (
          <div className="rounded-3xl border border-[#E1E9E4] bg-white divide-y divide-[#E1E9E4] overflow-hidden">
            {items.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 ${
                  !n.isRead ? "bg-[#E8F4EE]/40" : ""
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F5F8F6] px-2.5 py-0.5 text-[10px] font-bold text-[#77827C]">
                      {n.type}
                    </span>
                    <span className="text-xs text-[#77827C]">
                      {formatDate(n.createdAt)}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-sm font-bold text-[#24352D]">
                    {n.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#77827C]">{n.message}</p>
                </div>
                {n.linkUrl && (
                  <Link
                    href={n.linkUrl}
                    className="rounded-xl border border-[#E1E9E4] px-3 py-1.5 text-xs font-bold text-[#126B46] hover:bg-[#E8F4EE] shrink-0"
                  >
                    Open →
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}

