import { apiClient } from "@/lib/apiClient";
import type { CredentialDocument, EmployerProfile, JobApplicationItem } from "@/types";

export interface EmployerDashboardResponse {
  employer: EmployerProfile;
  subscription: {
    status: string;
    endDate: string;
    jobPostsUsed: number;
    plan: { name: string; jobPostLimit: number | null };
  } | null;
  stats: {
    activeJobs: number;
    totalApplicants: number;
    shortlisted: number;
    hired: number;
  };
  recentApplicants: Array<{
    id: string;
    status: string;
    appliedAt: string;
    job: { id: string; title: string };
    jobSeeker: {
      id: string;
      professionalTitle: string;
      yearsOfExperience: number;
      user: { id: string; fullName: string };
    };
  }>;
  weeklyAnalytics: Array<{ label: string; value: number }>;
}

export const employerService = {
  async getDashboard(): Promise<EmployerDashboardResponse> {
    const { data } = await apiClient.get<EmployerDashboardResponse>(
      "/employer/dashboard/"
    );
    return data;
  },

  async getProfile(): Promise<{
    profile: EmployerProfile;
    documents: CredentialDocument[];
  }> {
    const { data } = await apiClient.get("/employer/profile/");
    return data;
  },

  async updateProfile(payload: Partial<EmployerProfile>) {
    const { data } = await apiClient.put("/employer/profile/", payload);
    return data;
  },

  async shortlistCandidate(jobSeekerId: string, notes = "") {
    const { data } = await apiClient.post("/employer/shortlist/", {
      jobSeekerId,
      notes,
    });
    return data;
  },

  async removeShortlist(jobSeekerId: string) {
    const { data } = await apiClient.delete(
      `/employer/shortlist/?jobSeekerId=${jobSeekerId}`
    );
    return data;
  },

  async inviteCandidate(payload: {
    jobSeekerId: string;
    jobId?: string | null;
    message?: string;
  }) {
    const { data } = await apiClient.post("/employer/invite/", payload);
    return data;
  },

  async getSavedSearches() {
    const { data } = await apiClient.get("/employer/saved-searches/");
    return data;
  },

  async saveSearch(name: string, filters: Record<string, unknown>) {
    const { data } = await apiClient.post("/employer/saved-searches/", {
      name,
      filters,
    });
    return data;
  },

  async deleteSavedSearch(id: string) {
    const { data } = await apiClient.delete(`/employer/saved-searches/?id=${id}`);
    return data;
  },

  async getApplicants(params?: {
    jobId?: string;
    status?: string;
  }): Promise<{ applications: JobApplicationItem[] }> {
    const { data } = await apiClient.get("/applications/", { params });
    return data;
  },
};

