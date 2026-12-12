import { apiClient } from "@/lib/apiClient";

export const networkService = {
  async getFeedAndConnections() {
    const { data } = await apiClient.get("/network/");
    return data;
  },

  async connectAction(payload: {
    action: "SEND" | "ACCEPT" | "IGNORE" | "REMOVE";
    targetUserId?: string;
    connectionId?: string;
  }) {
    const { data } = await apiClient.post("/network/connect/", payload);
    return data;
  },

  async createPost(payload: {
    content: string;
    specialtyTag?: string;
    imageUrl?: string;
  }) {
    const { data } = await apiClient.post("/network/posts/", payload);
    return data;
  },

  async interactPost(
    postId: string,
    payload: { action: "LIKE" | "COMMENT" | "SHARE"; content?: string }
  ) {
    const { data } = await apiClient.post(
      `/network/posts/${postId}/interact/`,
      payload
    );
    return data;
  },

  async toggleGroup(groupId: string) {
    const { data } = await apiClient.post("/network/groups/", { groupId });
    return data;
  },
};

