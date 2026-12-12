import { apiClient } from "@/lib/apiClient";
import type { CredentialDocument, JobSeekerProfile } from "@/types";

export interface JobSeekerProfileResponse {
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    avatarUrl?: string | null;
  };
  profile: JobSeekerProfile;
  credentials: CredentialDocument[];
  profileStrength: {
    percentage: number;
    checks: Array<{ key: string; label: string; done: boolean }>;
  };
}

export const jobSeekerService = {
  async getProfile(): Promise<JobSeekerProfileResponse> {
    const { data } = await apiClient.get<JobSeekerProfileResponse>(
      "/job-seeker/profile/"
    );
    return data;
  },

  async updateProfile(payload: Record<string, unknown>) {
    const { data } = await apiClient.put("/job-seeker/profile/", payload);
    return data;
  },

  async addExperience(payload: {
    title: string;
    organisation: string;
    location?: string;
    startDate: string;
    endDate?: string | null;
    isCurrent?: boolean;
    description?: string;
  }) {
    const { data } = await apiClient.post("/job-seeker/experience/", payload);
    return data;
  },

  async deleteExperience(id: string) {
    const { data } = await apiClient.delete(`/job-seeker/experience/?id=${id}`);
    return data;
  },

  async addEducation(payload: {
    degree: string;
    institution: string;
    fieldOfStudy?: string;
    startYear: string;
    endYear?: string | null;
    description?: string;
  }) {
    const { data } = await apiClient.post("/job-seeker/education/", payload);
    return data;
  },

  async deleteEducation(id: string) {
    const { data } = await apiClient.delete(`/job-seeker/education/?id=${id}`);
    return data;
  },
};

