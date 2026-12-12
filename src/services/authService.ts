import { apiClient } from "@/lib/apiClient";
import type { AuthUser, UserSubscription } from "@/types";

export interface AuthMeResponse {
  user: AuthUser | null;
  subscription: UserSubscription | null;
  unreadNotifications: number;
  unreadMessages: number;
}

export interface LoginResponse {
  access_token?: string;
  token?: string;
  user: AuthUser;
  redirectPath?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>("/auth/login/", {
      email,
      password,
    });
    return data;
  },

  async registerJobSeeker(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    professionalCategory: string;
    acceptTerms: boolean;
  }): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>("/auth/register/", {
      role: "JOB_SEEKER",
      ...payload,
    });
    return data;
  },

  async registerEmployer(formData: FormData): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>(
      "/auth/register/",
      formData
    );
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout/");
  },

  async me(): Promise<AuthMeResponse> {
    const { data } = await apiClient.get<AuthMeResponse>("/auth/me/");
    return data;
  },

  async forgotPassword(email: string): Promise<{ message: string; resetUrl?: string }> {
    const { data } = await apiClient.post("/auth/forgot-password/", { email });
    return data;
  },

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const { data } = await apiClient.post("/auth/reset-password/", {
      token,
      password,
    });
    return data;
  },

  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const { data } = await apiClient.post("/auth/change-password/", payload);
    return data;
  },
};

