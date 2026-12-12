"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  async function loadNotifications() {
    try {
      const res = await apiFetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.notifications || []);
      setUnread(data.unreadCount || 0);
    } catch {
      // ignore transient
    }
  }

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 20000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function markRead(id?: string) {
    await apiFetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify(id ? { id } : { markAll: true }),
    });
    await loadNotifications();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          if (!open) loadNotifications();
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E1E9E4] bg-white text-[#24352D] transition hover:border-[#198754] hover:text-[#126B46]"
        aria-label="Notifications"
      >
        <Bell className="h-4.5 w-4.5" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#F2A900] px-1 text-[10px] font-bold text-[#103C2E]">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#E1E9E4] bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E1E9E4] px-4 py-3 bg-[#F5F8F6]">
            <span className="text-sm font-bold text-[#24352D]">
              Notifications {unread > 0 && `(${unread})`}
            </span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markRead()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#126B46] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#E1E9E4]">
            {items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[#77827C]">
                No notifications yet.
              </div>
            ) : (
              items.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    if (!n.isRead) markRead(n.id);
                    setOpen(false);
                  }}
                  className={`px-4 py-3 text-left transition hover:bg-[#F5F8F6] cursor-pointer ${
                    !n.isRead ? "bg-[#E8F4EE]/50" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#24352D]">
                      {n.title}
                    </p>
                    {!n.isRead && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#198754]" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#77827C] line-clamp-2">
                    {n.message}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#77827C]">
                    <span>
                      {new Date(n.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                    {n.linkUrl && (
                      <Link
                        href={n.linkUrl}
                        className="font-semibold text-[#126B46] hover:underline"
                      >
                        View
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2 text-center">
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-[#126B46] hover:underline"
            >
              View Notification History
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

