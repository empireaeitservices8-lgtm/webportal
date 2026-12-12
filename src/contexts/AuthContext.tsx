"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authService } from "@/services/authService";
import { clearClientSession } from "@/lib/auth";
import type { AuthUser, UserSubscription } from "@/types";

interface AuthContextValue {
  user: AuthUser | null;
  subscription: UserSubscription | null;
  unreadNotifications: number;
  unreadMessages: number;
  loading: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  subscription: null,
  unreadNotifications: 0,
  unreadMessages: 0,
  loading: true,
  refreshSession: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await authService.me();
      setUser(data.user || null);
      setSubscription(data.subscription || null);
      setUnreadNotifications(data.unreadNotifications || 0);
      setUnreadMessages(data.unreadMessages || 0);
    } catch {
      setUser(null);
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore network error on logout
    }
    clearClientSession();
    setUser(null);
    setSubscription(null);
    setUnreadNotifications(0);
    setUnreadMessages(0);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        subscription,
        unreadNotifications,
        unreadMessages,
        loading,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

