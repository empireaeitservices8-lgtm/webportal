import { apiClient } from "@/lib/apiClient";
import type { PortalEvent } from "@/types";

export const eventService = {
  async list(params?: {
    category?: string;
    archived?: boolean;
    mine?: boolean;
  }): Promise<{ events: PortalEvent[] }> {
    const { data } = await apiClient.get("/events/", { params });
    return data;
  },

  async create(payload: Record<string, unknown>) {
    const { data } = await apiClient.post("/events/", payload);
    return data;
  },

  async registrationAction(
    eventId: string,
    payload: {
      action: "REGISTER" | "CANCEL" | "MARK_ATTENDED" | "ARCHIVE";
      userId?: string;
    }
  ) {
    const { data } = await apiClient.post(`/events/${eventId}/register/`, payload);
    return data;
  },
};

