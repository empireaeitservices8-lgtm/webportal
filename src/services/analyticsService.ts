import { apiClient } from "@/lib/apiClient";

export const analyticsService = {
  async getAdminOverview() {
    const { data } = await apiClient.get("/admin/overview/");
    return data;
  },

  async getEmployerAnalytics() {
    const { data } = await apiClient.get("/employer/dashboard/");
    return data;
  },
};

