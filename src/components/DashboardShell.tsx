"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  UserCheck,
  Search,
  FileText,
  MessageSquare,
  Users,
  Newspaper,
  Calendar,
  CreditCard,
  PlusCircle,
  Briefcase,
  Building2,
  ShieldCheck,
  Settings,
  BarChart3,
  Menu,
  X,
  LogOut,
  ExternalLink,
  ChevronDown,
  Award,
} from "lucide-react";
import { Logo } from "./Logo";
import { NotificationBell } from "./NotificationBell";
import { useAuth } from "@/contexts/AuthContext";
import type { UserRole } from "@/types";

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  profile: UserCheck,
  search: Search,
  applications: FileText,
  messages: MessageSquare,
  network: Users,
  news: Newspaper,
  events: Calendar,
  plan: CreditCard,
  postJob: PlusCircle,
  jobs: Briefcase,
  applicants: Users,
  talent: Search,
  employers: Building2,
  verification: ShieldCheck,
  settings: Settings,
  analytics: BarChart3,
  portfolio: Award,
};

const ROLE_SIDEBARS: Record<
  UserRole,
  {
    title: string;
    accentBg: string;
    badgeColor: string;
    items: DashboardNavItem[];
  }
> = {
  JOB_SEEKER: {
    title: "Job Seeker Portal",
    accentBg: "bg-[#126B46]",
    badgeColor: "bg-[#E8F4EE] text-[#126B46]",
    items: [
      { href: "/dashboard/job-seeker", label: "Dashboard", icon: "dashboard" },
      { href: "/dashboard/job-seeker/profile", label: "My Profile", icon: "profile" },
      { href: "/dashboard/job-seeker/jobs", label: "Search Jobs", icon: "search" },
      { href: "/dashboard/job-seeker/applications", label: "Applications", icon: "applications" },
      { href: "/dashboard/job-seeker/messages", label: "Messages", icon: "messages" },
      { href: "/dashboard/job-seeker/network", label: "My Network", icon: "network" },
      { href: "/dashboard/job-seeker/news", label: "News", icon: "news" },
      { href: "/dashboard/job-seeker/events", label: "Events", icon: "events" },
      { href: "/dashboard/job-seeker/plan", label: "My Plan", icon: "plan" },
      { href: "/dashboard/job-seeker/settings", label: "Settings", icon: "settings" },
    ],
  },
  EMPLOYER: {
    title: "Employer Portal",
    accentBg: "bg-[#2865A5]",
    badgeColor: "bg-blue-50 text-[#2865A5]",
    items: [
      { href: "/dashboard/employer", label: "Dashboard", icon: "dashboard" },
      { href: "/dashboard/employer/profile", label: "Company Profile", icon: "employers" },
      { href: "/dashboard/employer/post-job", label: "Post a Job", icon: "postJob" },
      { href: "/dashboard/employer/jobs", label: "Manage Jobs", icon: "jobs" },
      { href: "/dashboard/employer/applicants", label: "Applicants", icon: "applicants" },
      { href: "/dashboard/employer/talent", label: "Talent Search", icon: "talent" },
      { href: "/dashboard/employer/messages", label: "Messages", icon: "messages" },
      { href: "/dashboard/employer/news", label: "News", icon: "news" },
      { href: "/dashboard/employer/events", label: "Events", icon: "events" },
      { href: "/dashboard/employer/plan", label: "My Plan", icon: "plan" },
      { href: "/dashboard/employer/settings", label: "Settings", icon: "settings" },
    ],
  },
  ADMIN: {
    title: "Admin Control Panel",
    accentBg: "bg-[#103C2E]",
    badgeColor: "bg-[#F2A900]/20 text-[#103C2E]",
    items: [
      { href: "/dashboard/admin", label: "Dashboard", icon: "dashboard" },
      { href: "/dashboard/admin/users", label: "Users", icon: "network" },
      { href: "/dashboard/admin/employers", label: "Employers", icon: "employers" },
      { href: "/dashboard/admin/jobs", label: "Jobs", icon: "jobs" },
      { href: "/dashboard/admin/verification", label: "Verification", icon: "verification" },
      { href: "/dashboard/admin/news-events", label: "News and Events", icon: "news" },
      { href: "/dashboard/admin/subscriptions", label: "Subscriptions", icon: "plan" },
      { href: "/dashboard/admin/reports", label: "Reports & Analytics", icon: "analytics" },
      { href: "/dashboard/admin/settings", label: "Settings", icon: "settings" },
    ],
  },
};

export function DashboardShell({
  role,
  userName,
  userEmail,
  subtitle,
  children,
}: {
  role: UserRole;
  userName: string;
  userEmail: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const config = ROLE_SIDEBARS[role];

  async function handleLogout() {
    await logout();
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-[#E1E9E4]">
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#E1E9E4]">
        <Logo />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#77827C] hover:bg-[#F5F8F6]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${config.badgeColor}`}
        >
          {config.title}
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {config.items.map((item) => {
          const Icon = ICON_MAP[item.icon] || LayoutDashboard;
          const isExactDashboard =
            item.href === "/dashboard/job-seeker" ||
            item.href === "/dashboard/employer" ||
            item.href === "/dashboard/admin";
          const active = isExactDashboard
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? `${config.accentBg} text-white shadow-sm`
                  : "text-[#24352D] hover:bg-[#F5F8F6] hover:text-[#126B46]"
              }`}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E1E9E4] p-4 space-y-2">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3.5 py-2 text-xs font-semibold text-[#24352D] hover:border-[#198754]"
        >
          <span>Public Portal</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#77827C]" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F8F6]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-68 max-w-[80vw] h-full z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E1E9E4] bg-white/95 backdrop-blur px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-[#E1E9E4] p-2 text-[#24352D]"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate">
              <p className="text-sm font-bold text-[#24352D] truncate">
                {subtitle || config.title}
              </p>
              <p className="text-xs text-[#77827C] hidden sm:block truncate">
                D5 Connect Healthcare Recruitment &amp; Networking
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2.5 rounded-xl border border-[#E1E9E4] bg-white px-2.5 py-1.5 text-left transition hover:border-[#198754]"
              >
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white ${config.accentBg}`}
                >
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="text-xs font-bold text-[#24352D] max-w-[130px] truncate">
                    {userName}
                  </p>
                  <p className="text-[11px] text-[#77827C] max-w-[130px] truncate">
                    {userEmail}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#77827C]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E1E9E4] bg-white shadow-xl py-1.5 z-50">
                  <Link
                    href={
                      role === "JOB_SEEKER"
                        ? "/dashboard/job-seeker/profile"
                        : role === "EMPLOYER"
                        ? "/dashboard/employer/profile"
                        : "/dashboard/admin/settings"
                    }
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-[#24352D] hover:bg-[#F5F8F6]"
                  >
                    Profile
                  </Link>
                  <Link
                    href={
                      role === "JOB_SEEKER"
                        ? "/dashboard/job-seeker/settings"
                        : role === "EMPLOYER"
                        ? "/dashboard/employer/settings"
                        : "/dashboard/admin/settings"
                    }
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-[#24352D] hover:bg-[#F5F8F6]"
                  >
                    Settings
                  </Link>
                  <Link
                    href="/notifications"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block px-4 py-2 text-xs font-semibold text-[#24352D] hover:bg-[#F5F8F6]"
                  >
                    Notifications
                  </Link>
                  <div className="my-1 border-t border-[#E1E9E4]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
