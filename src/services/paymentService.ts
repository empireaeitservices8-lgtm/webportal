import { apiClient } from "@/lib/apiClient";
import type { PaymentTransaction, UserSubscription } from "@/types";

export const paymentService = {
  async initiateOrder(payload: {
    planId: string;
    paymentMethod: "UPI" | "CARD" | "NET_BANKING" | "WALLET";
  }): Promise<{
    transaction: PaymentTransaction;
    orderSummary: {
      planName: string;
      targetRole: string;
      duration: string;
      price: number;
      totalAmount: number;
      features: string[];
    };
    checkoutUrl?: string | null;
    gatewayPayload?: Record<string, unknown>;
  }> {
    const { data } = await apiClient.post("/payments/initiate/", payload);
    return data;
  },

  async verifyPayment(payload: {
    paymentReference: string;
    gatewayPaymentId?: string;
    gatewaySignature?: string;
  }): Promise<{
    transaction: PaymentTransaction;
    subscription: UserSubscription;
    receiptNumber: string;
  }> {
    const { data } = await apiClient.post("/payments/verify/", payload);
    return data;
  },

  async checkStatus(paymentReference: string): Promise<{
    transaction: PaymentTransaction;
    subscription?: UserSubscription | null;
  }> {
    const { data } = await apiClient.get(`/payments/status/${paymentReference}/`);
    return data;
  },
};

