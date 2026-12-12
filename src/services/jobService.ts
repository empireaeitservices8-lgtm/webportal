import { apiClient } from "@/lib/apiClient";
import type { JobListing } from "@/types";

export interface JobsSearchParams {
  mine?: boolean;
  q?: string;
  specialty?: string;
  location?: string;
  jobType?: string;
  minExp?: number;
  qualification?: string;
  employer?: string;
  verifiedOnly?: boolean;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export const jobService = {
  async list(params: JobsSearchParams = {}): Promise<{
    jobs: JobListing[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const { data } = await apiClient.get("/jobs/", { params });
    return data;
  },

  async getById(id: string): Promise<{
    job: JobListing;
    isSaved: boolean;
    existingApplication: { id: string; status: string } | null;
    canApply?: boolean;
    applyEligibilityReason?: string | null;
  }> {
    const { data } = await apiClient.get(`/jobs/${id}/`);
    return data;
  },

  async create(payload: Record<string, unknown>) {
    const { data } = await apiClient.post("/jobs/", payload);
    return data;
  },

  async update(id: string, payload: Record<string, unknown>) {
    const { data } = await apiClient.put(`/jobs/${id}/`, payload);
    return data;
  },

  async remove(id: string) {
    const { data } = await apiClient.delete(`/jobs/${id}/`);
    return data;
  },

  async saveJob(id: string) {
    const { data } = await apiClient.post(`/jobs/${id}/save/`);
    return data;
  },

  async unsaveJob(id: string) {
    const { data } = await apiClient.delete(`/jobs/${id}/save/`);
    return data;
  },
};

