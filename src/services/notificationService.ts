import { apiClient } from "@/lib/apiClient";
import type { PortalNotification } from "@/types";

export const notificationService = {
  async list(): Promise<{
    notifications: PortalNotification[];
    unreadCount: number;
  }> {
    const { data } = await apiClient.get("/notifications/");
    return data;
  },

  async markAsRead(payload: { id?: string; markAll?: boolean }) {
    const { data } = await apiClient.patch("/notifications/", payload);
    return data;
  },
};

