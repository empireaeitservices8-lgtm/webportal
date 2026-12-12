import { apiClient, WS_BASE_URL } from "@/lib/apiClient";
import { getAccessToken } from "@/lib/auth";

export const messagingService = {
  async listConversations() {
    const { data } = await apiClient.get("/messages/conversations/");
    return data;
  },

  async startConversation(recipientId: string): Promise<{ conversationId: string }> {
    const { data } = await apiClient.post("/messages/conversations/", {
      recipientId,
    });
    return data;
  },

  async getMessages(conversationId: string) {
    const { data } = await apiClient.get(`/messages/${conversationId}/`);
    return data;
  },

  async sendMessage(conversationId: string, formData: FormData) {
    const { data } = await apiClient.post(
      `/messages/${conversationId}/`,
      formData
    );
    return data;
  },

  async blockUser(userId: string) {
    const { data } = await apiClient.post(`/users/${userId}/block/`);
    return data;
  },

  async unblockUser(userId: string) {
    const { data } = await apiClient.delete(`/users/${userId}/block/`);
    return data;
  },

  async reportUser(userId: string, reason: string, details = "") {
    const { data } = await apiClient.post(`/users/${userId}/report/`, {
      reason,
      details,
    });
    return data;
  },

  createChatWebSocket(conversationId: string): WebSocket | null {
    if (typeof window === "undefined") return null;
    const token = getAccessToken();
    const query = token ? `?token=${encodeURIComponent(token)}` : "";
    return new WebSocket(`${WS_BASE_URL}/chat/${conversationId}/${query}`);
  },
};

