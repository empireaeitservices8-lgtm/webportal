import { apiClient } from "@/lib/apiClient";
import type { ProfessionalCard } from "@/types";

export interface ProfessionalsFilterParams {
  q?: string;
  specialty?: string;
  qualification?: string;
  location?: string;
  availability?: string;
  minExp?: number;
  rating4plus?: boolean;
  verifiedOnly?: boolean;
  topRated?: boolean;
  mode?: "public" | "talent";
}

export const portfolioService = {
  async searchDirectory(
    params: ProfessionalsFilterParams = {}
  ): Promise<{ professionals: ProfessionalCard[] }> {
    const { data } = await apiClient.get("/professionals/", { params });
    return data;
  },

  async getPortfolio(id: string) {
    const { data } = await apiClient.get(`/professionals/${id}/`);
    return data;
  },
};

