import { apiClient } from "@/lib/apiClient";

export const adminService = {
  async getOverview() {
    const { data } = await apiClient.get("/admin/overview/");
    return data;
  },

  async getUsers() {
    const { data } = await apiClient.get("/admin/users/");
    return data;
  },

  async updateUser(payload: Record<string, unknown>) {
    const { data } = await apiClient.patch("/admin/users/", payload);
    return data;
  },

  async getEmployers() {
    const { data } = await apiClient.get("/admin/employers/");
    return data;
  },

  async decideEmployer(payload: {
    employerId: string;
    decision: "APPROVE" | "REJECT";
    rejectionReason?: string;
  }) {
    const { data } = await apiClient.patch("/admin/employers/", payload);
    return data;
  },

  async getJobs() {
    const { data } = await apiClient.get("/admin/jobs/");
    return data;
  },

  async updateJob(payload: {
    jobId: string;
    action: "APPROVE" | "REJECT" | "TOGGLE_FEATURED";
    rejectionReason?: string;
  }) {
    const { data } = await apiClient.patch("/admin/jobs/", payload);
    return data;
  },

  async getVerifications() {
    const { data } = await apiClient.get("/admin/verification/");
    return data;
  },

  async updateVerification(payload: {
    credentialId: string;
    status: "UNDER_REVIEW" | "VERIFIED" | "REJECTED";
    rejectionReason?: string;
  }) {
    const { data } = await apiClient.patch("/admin/verification/", payload);
    return data;
  },

  async getNewsAndEvents() {
    const { data } = await apiClient.get("/admin/news-events/");
    return data;
  },

  async moderateNewsOrEvent(payload: Record<string, unknown>) {
    const { data } = await apiClient.patch("/admin/news-events/", payload);
    return data;
  },

  async deleteNewsOrEvent(kind: "NEWS" | "EVENT", id: string) {
    const { data } = await apiClient.delete(
      `/admin/news-events/?kind=${kind}&id=${id}`
    );
    return data;
  },

  async getSubscriptions() {
    const { data } = await apiClient.get("/admin/subscriptions/");
    return data;
  },

  async createPlan(payload: Record<string, unknown>) {
    const { data } = await apiClient.post("/admin/subscriptions/", payload);
    return data;
  },

  async updatePlan(payload: Record<string, unknown>) {
    const { data } = await apiClient.put("/admin/subscriptions/", payload);
    return data;
  },

  async getSettings() {
    const { data } = await apiClient.get("/admin/settings/");
    return data;
  },

  async updateSettings(payload: Record<string, unknown>) {
    const { data } = await apiClient.put("/admin/settings/", payload);
    return data;
  },
};

