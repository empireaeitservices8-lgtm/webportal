"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LayoutDashboard, LogOut, User as UserIcon } from "lucide-react";
import { Logo } from "./Logo";
import { NotificationBell } from "./NotificationBell";
import { apiFetch } from "@/lib/api";
import { clearClientSession } from "@/lib/auth";

interface NavUser {
  id: string;
  fullName: string;
  email: string;
  role: "JOB_SEEKER" | "EMPLOYER" | "ADMIN";
}

export function PublicNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(null);

  useEffect(() => {
    apiFetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, [pathname]);

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/dashboard/admin"
      : user?.role === "EMPLOYER"
      ? "/dashboard/employer"
      : "/dashboard/job-seeker";

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    clearClientSession();
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    { href: "/jobs", label: "Jobs" },
    { href: "/professionals", label: "Professionals" },
    { href: "/news", label: "News" },
    { href: "/events", label: "Events" },
    { href: "/employers", label: "Employers" },
    { href: "/plans", label: "Plans" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E1E9E4] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#E8F4EE] text-[#126B46]"
                    : "text-[#24352D] hover:bg-[#F5F8F6] hover:text-[#126B46]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          {user ? (
            <>
              <NotificationBell />
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-xl bg-[#126B46] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103C2E]"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-sm font-semibold text-[#24352D] transition hover:bg-red-50 hover:text-red-700 hover:border-red-200"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl border border-[#E1E9E4] bg-white px-4 py-2 text-sm font-semibold text-[#24352D] transition hover:border-[#198754] hover:text-[#126B46]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#126B46] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#103C2E]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden rounded-xl border border-[#E1E9E4] p-2 text-[#24352D]"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E1E9E4] bg-white px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#24352D] hover:bg-[#E8F4EE] hover:text-[#126B46]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[#E1E9E4] flex flex-col gap-2">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#77827C]">
                  <UserIcon className="h-4 w-4" />
                  <span>{user.fullName}</span>
                </div>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#126B46] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="rounded-xl border border-[#E1E9E4] px-4 py-2.5 text-sm font-semibold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-[#E1E9E4] px-4 py-2.5 text-center text-sm font-semibold text-[#24352D]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#126B46] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

