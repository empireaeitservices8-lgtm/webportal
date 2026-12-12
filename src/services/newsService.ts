import { apiClient } from "@/lib/apiClient";
import type { NewsArticle } from "@/types";

export const newsService = {
  async list(params?: {
    category?: string;
    q?: string;
    bookmarked?: boolean;
    mine?: boolean;
  }): Promise<{ posts: NewsArticle[] }> {
    const { data } = await apiClient.get("/news/", { params });
    return data;
  },

  async getById(id: string): Promise<{ post: NewsArticle }> {
    const { data } = await apiClient.get(`/news/${id}/`);
    return data;
  },

  async create(payload: {
    title: string;
    category: string;
    summary?: string;
    content: string;
    imageUrl?: string | null;
    scheduledFor?: string | null;
  }) {
    const { data } = await apiClient.post("/news/", payload);
    return data;
  },

  async toggleBookmark(id: string): Promise<{ bookmarked: boolean }> {
    const { data } = await apiClient.post(`/news/${id}/bookmark/`);
    return data;
  },
};

