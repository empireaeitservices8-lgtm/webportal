import { apiClient } from "@/lib/apiClient";
import type {
  PaymentTransaction,
  SubscriptionPlan,
  UserSubscription,
} from "@/types";

export const subscriptionService = {
  async getPublicPlans(
    role?: "JOB_SEEKER" | "EMPLOYER"
  ): Promise<{ plans: SubscriptionPlan[] }> {
    const { data } = await apiClient.get("/plans/", {
      params: role ? { role } : undefined,
    });
    return data;
  },

  async getMySubscription(): Promise<{
    activeSubscription: UserSubscription | null;
    history: UserSubscription[];
    transactions: PaymentTransaction[];
  }> {
    const { data } = await apiClient.get("/subscriptions/me/");
    return data;
  },
};

