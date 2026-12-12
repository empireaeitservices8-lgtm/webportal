"use client";

import { useCallback, useEffect, useState } from "react";
import { notificationService } from "@/services/notificationService";
import type { PortalNotification } from "@/types";

export function useNotifications(pollIntervalMs = 25000) {
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationService.list();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // unauthenticated or backend offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    if (pollIntervalMs <= 0) return;
    const timer = setInterval(load, pollIntervalMs);
    return () => clearInterval(timer);
  }, [load, pollIntervalMs]);

  const markRead = useCallback(
    async (id?: string) => {
      await notificationService.markAsRead(id ? { id } : { markAll: true });
      await load();
    },
    [load]
  );

  return { notifications, unreadCount, loading, reload: load, markRead };
}

