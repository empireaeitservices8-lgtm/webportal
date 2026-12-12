import { apiClient } from "@/lib/apiClient";
import type { ApplicationStatus, JobApplicationItem } from "@/types";

export const applicationService = {
  async apply(jobId: string, formData: FormData) {
    const { data } = await apiClient.post(`/jobs/${jobId}/apply/`, formData);
    return data;
  },

  async list(params?: {
    jobId?: string;
    status?: string;
  }): Promise<{
    applications: JobApplicationItem[];
    savedJobs?: Array<{ id: string; job: JobApplicationItem["job"] }>;
  }> {
    const { data } = await apiClient.get("/applications/", { params });
    return data;
  },

  async updateStatus(
    id: string,
    payload: {
      status: ApplicationStatus;
      interviewDate?: string;
      interviewNotes?: string;
      employerNotes?: string;
    }
  ) {
    const { data } = await apiClient.patch(`/applications/${id}/`, payload);
    return data;
  },
};

