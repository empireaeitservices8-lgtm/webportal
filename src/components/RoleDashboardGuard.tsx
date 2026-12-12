"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "./DashboardShell";
import { apiFetch } from "@/lib/api";
import { getDashboardPathForRole, type UserRole } from "@/lib/auth";

export function RoleDashboardGuard({
  requiredRole,
  subtitle,
  children,
}: {
  requiredRole: UserRole;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<{
    fullName: string;
    email: string;
    role: UserRole;
  } | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => {
        if (!d.user) {
          router.replace("/login");
          return;
        }
        if (d.user.role !== requiredRole) {
          router.replace(getDashboardPathForRole(d.user.role));
          return;
        }
        setUser(d.user);
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setChecked(true));
  }, [requiredRole, router]);

  if (!checked || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8F6] text-sm text-[#77827C]">
        Loading D5 Connect portal...
      </div>
    );
  }

  return (
    <DashboardShell
      role={user.role}
      userName={user.fullName}
      userEmail={user.email}
      subtitle={subtitle}
    >
      {children}
    </DashboardShell>
  );
}
