import { apiClient } from "@/lib/apiClient";

export const reviewService = {
  async submitReview(
    portfolioId: string,
    payload: { rating: number; comment: string }
  ): Promise<{ averageRating: number; reviewCount: number }> {
    const { data } = await apiClient.post(
      `/professionals/${portfolioId}/reviews/`,
      payload
    );
    return data;
  },
};

