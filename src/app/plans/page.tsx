"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Sparkles, ShieldCheck, ArrowRight, Info } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatINR } from "@/lib/constants";
import { subscriptionService } from "@/services/subscriptionService";
import type { SubscriptionPlan } from "@/types";

const REFERENCE_PLANS: SubscriptionPlan[] = [
  {
    id: "ref-seeker-basic",
    slug: "seeker-basic",
    name: "Basic",
    targetRole: "JOB_SEEKER",
    price: 299,
    durationDays: 30,
    durationLabel: "1 month",
    applicationLimit: 10,
    jobPostLimit: null,
    features: ["10 job applications", "Chat and news posts", "Basic profile"],
    canChat: true,
    canPostNews: true,
    canTalentSearch: false,
    isPopular: false,
    isActive: true,
  },
  {
    id: "ref-seeker-standard",
    slug: "seeker-standard",
    name: "Standard",
    targetRole: "JOB_SEEKER",
    price: 799,
    durationDays: 90,
    durationLabel: "3 months",
    applicationLimit: 40,
    jobPostLimit: null,
    features: ["40 job applications", "Chat and news posts", "Portfolio listing"],
    canChat: true,
    canPostNews: true,
    canTalentSearch: false,
    isPopular: true,
    isActive: true,
  },
  {
    id: "ref-seeker-premium",
    slug: "seeker-premium",
    name: "Premium",
    targetRole: "JOB_SEEKER",
    price: 2499,
    durationDays: 365,
    durationLabel: "12 months",
    applicationLimit: null,
    jobPostLimit: null,
    features: [
      "Unlimited applications",
      "Chat and news posts",
      "Featured top-rated profile",
    ],
    canChat: true,
    canPostNews: true,
    canTalentSearch: false,
    canFeaturedProfile: true,
    isPopular: false,
    isActive: true,
  },
  {
    id: "ref-employer-starter",
    slug: "employer-starter",
    name: "Starter",
    targetRole: "EMPLOYER",
    price: 1999,
    durationDays: 30,
    durationLabel: "1 month",
    applicationLimit: null,
    jobPostLimit: 3,
    features: ["3 job posts", "View applicants", "News posts"],
    canChat: false,
    canPostNews: true,
    canTalentSearch: false,
    isPopular: false,
    isActive: true,
  },
  {
    id: "ref-employer-business",
    slug: "employer-business",
    name: "Business",
    targetRole: "EMPLOYER",
    price: 4999,
    durationDays: 90,
    durationLabel: "3 months",
    applicationLimit: null,
    jobPostLimit: 15,
    features: ["15 job posts", "Talent search and chat", "News posts"],
    canChat: true,
    canPostNews: true,
    canTalentSearch: true,
    isPopular: true,
    isActive: true,
  },
  {
    id: "ref-employer-enterprise",
    slug: "employer-enterprise",
    name: "Enterprise",
    targetRole: "EMPLOYER",
    price: 14999,
    durationDays: 365,
    durationLabel: "12 months",
    applicationLimit: null,
    jobPostLimit: null,
    features: [
      "Unlimited job posts",
      "Featured jobs and talent search",
      "News posts",
    ],
    canChat: true,
    canPostNews: true,
    canTalentSearch: true,
    canFeaturedJobs: true,
    isPopular: false,
    isActive: true,
  },
];

function PlansContent() {
  const sp = useSearchParams();
  const initialTab = sp.get("tab") === "EMPLOYER" ? "EMPLOYER" : "JOB_SEEKER";
  const [tab, setTab] = useState<"JOB_SEEKER" | "EMPLOYER">(initialTab);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [usingReference, setUsingReference] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    subscriptionService
      .getPublicPlans()
      .then((d) => {
        if (d.plans && d.plans.length > 0) {
          setPlans(d.plans);
          setUsingReference(false);
        } else {
          setPlans(REFERENCE_PLANS);
          setUsingReference(true);
        }
      })
      .catch(() => {
        setPlans(REFERENCE_PLANS);
        setUsingReference(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const visiblePlans = plans.filter((p) => p.targetRole === tab);

  return (
    <div className="mx-auto max-w-7xl w-full px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EE] px-3.5 py-1 text-xs font-bold text-[#126B46]">
          <ShieldCheck className="h-4 w-4" />
          Transparent Healthcare Recruitment Plans
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-[#103C2E]">
          Subscription Plans
        </h1>
        <p className="mt-2 text-sm text-[#77827C]">
          Choose the right plan to unlock job applications, talent search, real-time
          messaging, and healthcare news publishing.
        </p>

        <div className="mt-6 inline-grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E1E9E4] bg-white p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setTab("JOB_SEEKER")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              tab === "JOB_SEEKER"
                ? "bg-[#126B46] text-white"
                : "text-[#24352D] hover:bg-[#F5F8F6]"
            }`}
          >
            Job Seeker Plans
          </button>
          <button
            type="button"
            onClick={() => setTab("EMPLOYER")}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold transition ${
              tab === "EMPLOYER"
                ? "bg-[#2865A5] text-white"
                : "text-[#24352D] hover:bg-[#F5F8F6]"
            }`}
          >
            Employer Plans
          </button>
        </div>
      </div>

      {usingReference && (
        <div className="mb-8 rounded-2xl border border-[#E1E9E4] bg-white px-4 py-3 text-xs text-[#77827C] flex items-center justify-center gap-2">
          <Info className="h-4 w-4 text-[#2865A5] shrink-0" />
          <span>
            Showing presentation reference plans. Live pricing and entitlements load
            automatically from <code className="font-mono text-[#24352D]">GET /api/v1/plans/</code> when your Python backend is running.
          </span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-white border border-[#E1E9E4] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visiblePlans.map((plan) => {
            const isEmp = plan.targetRole === "EMPLOYER";
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl bg-white p-7 shadow-xs flex flex-col justify-between transition hover:shadow-lg ${
                  plan.isPopular
                    ? isEmp
                      ? "border-2 border-[#2865A5]"
                      : "border-2 border-[#198754]"
                    : "border border-[#E1E9E4]"
                }`}
              >
                {plan.isPopular && (
                  <span
                    className={`absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-extrabold text-white shadow-sm ${
                      isEmp ? "bg-[#2865A5]" : "bg-[#126B46]"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#F2A900]" />
                    Popular
                  </span>
                )}

                <div>
                  <h2 className="text-xl font-extrabold text-[#103C2E]">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-[#77827C]">
                    {plan.durationLabel} validity
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold text-[#24352D]">
                      {formatINR(plan.price)}
                    </span>
                    <span className="text-xs font-semibold text-[#77827C]">
                      / {plan.durationLabel}
                    </span>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-[#24352D]"
                      >
                        <CheckCircle2
                          className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                            isEmp ? "text-[#2865A5]" : "text-[#198754]"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/checkout?planId=${plan.id}`}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white transition ${
                    isEmp
                      ? "bg-[#2865A5] hover:bg-[#1e4f82]"
                      : "bg-[#126B46] hover:bg-[#103C2E]"
                  }`}
                >
                  Subscribe to {plan.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function PlansPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1">
        <Suspense fallback={<div className="p-10 text-center text-sm">Loading plans...</div>}>
          <PlansContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
