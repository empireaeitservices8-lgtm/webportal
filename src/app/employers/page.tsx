import Link from "next/link";
import {
  Building2,
  ShieldCheck,
  Search,
  Users,
  BarChart3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";

export default function EmployersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-[#2865A5] to-[#103C2E] text-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-[#F2A900]">
              <Building2 className="h-4 w-4" />
              D5 Connect for Healthcare Employers
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold">
              Hire Verified Healthcare Professionals with Confidence
            </h1>
            <p className="mt-4 mx-auto max-w-2xl text-sm sm:text-base text-blue-100">
              Built for Hospitals, Clinics, Diagnostic Laboratories, and
              Healthcare Agencies. Verify your organisation, post clinical roles,
              and discover pre-verified talent.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register?role=EMPLOYER"
                className="rounded-xl bg-[#F2A900] px-6 py-3 text-sm font-extrabold text-[#103C2E] hover:bg-amber-400 transition"
              >
                Register Your Organisation
              </Link>
              <Link
                href="/plans?tab=EMPLOYER"
                className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                View Employer Plans
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#103C2E] text-center mb-8">
            Complete Employer Hiring Journey
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                icon: ShieldCheck,
                title: "Register & Verify",
                desc: "Submit your clinical establishment documents for rapid Admin verification and Verified Employer badge.",
              },
              {
                step: "02",
                icon: CheckCircle2,
                title: "Activate Plan & Post",
                desc: "Choose Starter, Business, or Enterprise plans and submit healthcare jobs for admin review.",
              },
              {
                step: "03",
                icon: Search,
                title: "Talent Search & Invite",
                desc: "Filter verified doctors, nurses, and technicians by specialty, experience, availability, and rating.",
              },
              {
                step: "04",
                icon: BarChart3,
                title: "Shortlist & Hire",
                desc: "Download CVs, verify licences, message candidates, schedule interviews, and track weekly analytics.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#E1E9E4] bg-white p-6 shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2865A5]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-extrabold text-[#77827C]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#24352D]">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-[#77827C] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-3xl border border-[#E1E9E4] bg-white p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F4EE] text-[#126B46]">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#103C2E]">
                  Ready to explore verified healthcare talent?
                </h3>
                <p className="text-sm text-[#77827C]">
                  Browse our Top-Rated Healthcare Professionals directory or log in
                  to your Employer Dashboard.
                </p>
              </div>
            </div>
            <Link
              href="/professionals"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2865A5] px-5 py-3 text-sm font-bold text-white hover:bg-[#1e4f82] shrink-0"
            >
              Browse Professionals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}

