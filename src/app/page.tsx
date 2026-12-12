"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Stethoscope,
  HeartPulse,
  Activity,
  Pill,
  FlaskConical,
  Building2,
  MapPin,
  Clock,
  ShieldCheck,
  Star,
  Calendar,
  BookOpen,
  Newspaper,
  ArrowRight,
  CheckCircle2,
  Users,
  MessageSquare,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { HomeSearchBar } from "@/components/HomeSearchBar";
import { apiFetch } from "@/lib/api";
import {
  SPECIALTIES,
  formatINR,
  formatJobType,
  formatEventCategory,
  formatNewsCategory,
  formatDate,
} from "@/lib/constants";

const SPECIALTY_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    desc: string;
  }
> = {
  Doctors: { icon: Stethoscope, desc: "Physicians, Surgeons & Specialists" },
  Nursing: { icon: HeartPulse, desc: "ICU, OT, Staff & Head Nurses" },
  "Allied Health": { icon: Activity, desc: "Physiotherapists & Technicians" },
  Pharmacy: { icon: Pill, desc: "Clinical & Hospital Pharmacists" },
  Laboratory: { icon: FlaskConical, desc: "Pathology, MLT & Diagnostics" },
  Administration: { icon: Building2, desc: "Hospital Ops & Quality Leads" },
};

interface HomeJob {
  id: string;
  title: string;
  specialty: string;
  jobType: string;
  experienceRequired: string;
  location: string;
  salaryMin: number | null;
  salaryMax: number | null;
  employer: {
    organisationName: string;
    verificationStatus: string;
  };
}

interface HomePro {
  id: string;
  fullName: string;
  professionalTitle: string;
  professionalCategory: string;
  yearsOfExperience: number;
  averageRating: number;
  reviewCount: number;
}

interface HomeEvent {
  id: string;
  title: string;
  category: string;
  description: string;
  venue: string;
  eventDate: string;
}

interface HomeNews {
  id: string;
  title: string;
  summary: string;
  category: string;
  publishedAt: string | null;
  createdAt: string;
  author: { fullName: string };
}

export default function HomePage() {
  const [featuredJobs, setFeaturedJobs] = useState<HomeJob[]>([]);
  const [topPros, setTopPros] = useState<HomePro[]>([]);
  const [events, setEvents] = useState<HomeEvent[]>([]);
  const [news, setNews] = useState<HomeNews[]>([]);
  const [jobsCount, setJobsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/jobs?featured=true&limit=6")
        .then((r) => (r.ok ? r.json() : { jobs: [], total: 0 }))
        .catch(() => ({ jobs: [], total: 0 })),
      apiFetch("/api/professionals?topRated=true")
        .then((r) => (r.ok ? r.json() : { professionals: [] }))
        .catch(() => ({ professionals: [] })),
      apiFetch("/api/events")
        .then((r) => (r.ok ? r.json() : { events: [] }))
        .catch(() => ({ events: [] })),
      apiFetch("/api/news")
        .then((r) => (r.ok ? r.json() : { posts: [] }))
        .catch(() => ({ posts: [] })),
    ])
      .then(([jData, pData, eData, nData]) => {
        setFeaturedJobs((jData.jobs || []).slice(0, 6));
        setJobsCount(jData.total || (jData.jobs || []).length);
        setTopPros((pData.professionals || []).slice(0, 4));
        setEvents((eData.events || []).slice(0, 4));
        setNews((nData.posts || []).slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  const fairsEvents = events.filter(
    (e) => e.category === "JOB_FAIR" || e.category === "HEALTH_FAIR"
  );
  const coursesWebinars = events.filter(
    (e) => e.category === "SHORT_COURSE" || e.category === "WEBINAR"
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E8F4EE] via-[#F5F8F6] to-[#F5F8F6] border-b border-[#E1E9E4]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#198754]/25 bg-white px-4 py-1.5 text-xs font-bold text-[#126B46] shadow-xs">
              <ShieldCheck className="h-4 w-4 text-[#198754]" />
              India&apos;s Verified Healthcare Recruitment &amp; Networking Platform
            </span>
            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#103C2E] leading-tight">
              Find Your Next Healthcare Job
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#77827C] leading-relaxed">
              Doctors, nurses, technicians and more. Apply to verified hospitals,
              clinics and labs.
            </p>
          </div>

          <div className="mx-auto max-w-4xl">
            <HomeSearchBar />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-[#24352D]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#198754]" />
              <span>{jobsCount} Active Healthcare Jobs</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2865A5]" />
              <span>Verified Hospitals &amp; Diagnostic Labs</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F2A900]" />
              <span>{topPros.length}+ Featured Verified Professionals</span>
            </div>
          </div>
        </div>
      </section>

      {/* BROWSE BY SPECIALTY */}
      <section className="mx-auto max-w-7xl w-full px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-[#103C2E]">
              Browse by Specialty
            </h2>
            <p className="mt-1 text-sm text-[#77827C]">
              Explore verified opportunities across core clinical and healthcare
              departments
            </p>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#126B46] hover:underline"
          >
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {SPECIALTIES.map((spec) => {
            const meta = SPECIALTY_META[spec];
            const Icon = meta.icon;
            return (
              <Link
                key={spec}
                href={`/jobs?specialty=${encodeURIComponent(spec)}`}
                className="group rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#198754] hover:shadow-md"
              >
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4EE] text-[#126B46] transition group-hover:bg-[#126B46] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-[#24352D]">{spec}</h3>
                <p className="mt-1 text-xs text-[#77827C] leading-snug">
                  {meta.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED HEALTHCARE JOBS */}
      <section className="bg-white border-y border-[#E1E9E4] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#198754]">
                Verified Openings
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-[#103C2E]">
                Featured Healthcare Jobs
              </h2>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#126B46] hover:underline"
            >
              Browse all listings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-44 rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6] animate-pulse"
                />
              ))}
            </div>
          ) : featuredJobs.length === 0 ? (
            <div className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/60 p-8 text-center text-sm text-[#77827C]">
              Connect your Python backend API to load live featured healthcare jobs.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/40 p-6 transition hover:bg-white hover:border-[#198754] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2865A5]/10 text-[#2865A5] font-extrabold text-sm">
                          {job.employer.organisationName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#24352D]">
                            {job.title}
                          </h3>
                          <p className="text-xs font-semibold text-[#2865A5] flex items-center gap-1">
                            {job.employer.organisationName}
                            {job.employer.verificationStatus === "VERIFIED" && (
                              <ShieldCheck className="h-3.5 w-3.5 text-[#198754]" />
                            )}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#E8F4EE] px-2.5 py-1 text-[11px] font-bold text-[#126B46]">
                        {formatJobType(job.jobType)}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#77827C]">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E1E9E4] px-2.5 py-1">
                        <MapPin className="h-3.5 w-3.5 text-[#126B46]" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E1E9E4] px-2.5 py-1">
                        <Clock className="h-3.5 w-3.5 text-[#126B46]" />
                        {job.experienceRequired}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E1E9E4] px-2.5 py-1">
                        {job.specialty}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E1E9E4] flex items-center justify-between gap-3">
                    <div>
                      {job.salaryMin && job.salaryMax ? (
                        <p className="text-xs font-bold text-[#24352D]">
                          {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}
                          <span className="font-normal text-[#77827C]">/mo</span>
                        </p>
                      ) : (
                        <p className="text-xs text-[#77827C]">Competitive Pay</p>
                      )}
                    </div>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103C2E]"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* TOP-RATED HEALTHCARE PROFESSIONALS */}
      <section className="mx-auto max-w-7xl w-full px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F2A900]">
              Verified Talent Directory
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#103C2E]">
              Top-Rated Healthcare Professionals
            </h2>
          </div>
          <Link
            href="/professionals"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#126B46] hover:underline"
          >
            Explore directory <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {topPros.length === 0 ? (
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-8 text-center text-sm text-[#77827C]">
            Verified professionals will appear here once loaded from your Python backend.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {topPros.map((pro) => (
              <div
                key={pro.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs transition hover:border-[#198754] hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#126B46] text-white font-bold text-base">
                      {pro.fullName
                        .split(" ")
                        .map((p) => p[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#24352D] truncate flex items-center gap-1">
                        <span className="truncate">{pro.fullName}</span>
                        <ShieldCheck className="h-4 w-4 text-[#198754] shrink-0" />
                      </h3>
                      <p className="text-xs text-[#77827C] truncate">
                        {pro.professionalTitle || pro.professionalCategory}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-[#24352D]">
                      <Star className="h-3.5 w-3.5 fill-[#F2A900] text-[#F2A900]" />
                      {pro.averageRating.toFixed(1)}
                      <span className="font-normal text-[#77827C]">
                        ({pro.reviewCount} reviews)
                      </span>
                    </span>
                    <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#126B46]">
                      {pro.yearsOfExperience} yrs exp
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E1E9E4] flex items-center gap-2">
                  <Link
                    href={`/professionals/${pro.id}`}
                    className="flex-1 rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] py-2 text-center text-xs font-bold text-[#24352D] hover:border-[#198754] hover:text-[#126B46]"
                  >
                    View Portfolio
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* JOB FAIRS & EVENTS + SHORT COURSES & WEBINARS */}
      <section className="bg-white border-y border-[#E1E9E4] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-extrabold text-[#103C2E] flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-[#126B46]" />
                  Job Fairs and Healthcare Events
                </h2>
                <Link
                  href="/events"
                  className="text-xs font-bold text-[#126B46] hover:underline"
                >
                  All events →
                </Link>
              </div>
              <div className="space-y-3.5">
                {(fairsEvents.length > 0 ? fairsEvents : events.slice(0, 2)).map(
                  (ev) => (
                    <Link
                      key={ev.id}
                      href="/events"
                      className="block rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/50 p-5 transition hover:bg-white hover:border-[#198754]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#126B46]">
                          {formatEventCategory(ev.category)}
                        </span>
                        <span className="text-xs font-semibold text-[#77827C]">
                          {formatDate(ev.eventDate)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold text-[#24352D]">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#77827C] line-clamp-2">
                        {ev.venue} — {ev.description}
                      </p>
                    </Link>
                  )
                )}
                {events.length === 0 && (
                  <div className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/50 p-6 text-xs text-[#77827C]">
                    Upcoming health &amp; job fairs will display here.
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-extrabold text-[#103C2E] flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-[#2865A5]" />
                  Short Courses and Webinars
                </h2>
                <Link
                  href="/events"
                  className="text-xs font-bold text-[#2865A5] hover:underline"
                >
                  All courses →
                </Link>
              </div>
              <div className="space-y-3.5">
                {(coursesWebinars.length > 0
                  ? coursesWebinars
                  : events.slice(0, 2)
                ).map((ev) => (
                  <Link
                    key={ev.id}
                    href="/events"
                    className="block rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/50 p-5 transition hover:bg-white hover:border-[#2865A5]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#2865A5]">
                        {formatEventCategory(ev.category)}
                      </span>
                      <span className="text-xs font-semibold text-[#77827C]">
                        {formatDate(ev.eventDate)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-[#24352D]">
                      {ev.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#77827C] line-clamp-2">
                      {ev.venue} — {ev.description}
                    </p>
                  </Link>
                ))}
                {events.length === 0 && (
                  <div className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/50 p-6 text-xs text-[#77827C]">
                    CME short courses and webinars will display here.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST HEALTHCARE NEWS */}
      <section className="mx-auto max-w-7xl w-full px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <Newspaper className="h-6 w-6 text-[#126B46]" />
              Latest Healthcare News
            </h2>
            <p className="mt-1 text-sm text-[#77827C]">
              Policy updates, clinical research, hospital expansions, and career advice
            </p>
          </div>
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#126B46] hover:underline"
          >
            Read news feed <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {news.length === 0 ? (
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-8 text-center text-sm text-[#77827C]">
            Published healthcare news articles will appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {news.map((article) => (
              <Link
                key={article.id}
                href={`/news?article=${article.id}`}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-6 shadow-xs transition hover:border-[#198754] hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-bold text-[#126B46]">
                      {formatNewsCategory(article.category)}
                    </span>
                    <span className="text-[#77827C]">
                      {formatDate(article.publishedAt || article.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#24352D] leading-snug">
                    {article.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#77827C] line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E1E9E4] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#24352D]">
                    By {article.author.fullName}
                  </span>
                  <span className="font-bold text-[#126B46]">Read more →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* WHY CHOOSE D5 CONNECT */}
      <section className="bg-[#103C2E] text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Why Choose D5 Connect?
            </h2>
            <p className="mt-2 text-sm text-emerald-100/80">
              Built exclusively for verified healthcare recruitment, credential
              trust, and clinical career networking.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: "Verified Credentials",
                desc: "Medical Council registrations, nursing licences, and certificates are verified by Admins.",
              },
              {
                icon: Building2,
                title: "Trusted Employers",
                desc: "Every hospital, clinic, and diagnostic lab undergoes organisation verification before posting.",
              },
              {
                icon: MessageSquare,
                title: "Direct Real-Time Chat",
                desc: "Securely message hiring teams and peers, share documents, and schedule interviews.",
              },
              {
                icon: Users,
                title: "Healthcare Network",
                desc: "Connect with specialty peers, join clinical groups, and attend CME courses & job fairs.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/15 bg-white/5 p-6"
                >
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2A900] text-[#103C2E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-emerald-100/80 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DUAL CTA: JOB SEEKERS & EMPLOYERS */}
      <section className="mx-auto max-w-7xl w-full px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#198754]/25 bg-gradient-to-br from-[#E8F4EE] to-white p-8 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#126B46] px-3 py-1 text-xs font-bold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" />
                For Healthcare Professionals
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-[#103C2E]">
                Advance Your Clinical Career
              </h3>
              <p className="mt-2 text-sm text-[#77827C]">
                Build a verified portfolio, showcase your medical council
                credentials, apply to top hospitals, and grow your peer network.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="rounded-xl bg-[#126B46] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#103C2E]"
              >
                Register as Job Seeker
              </Link>
              <Link
                href="/plans"
                className="rounded-xl border border-[#126B46] px-5 py-2.5 text-sm font-bold text-[#126B46] hover:bg-[#E8F4EE]"
              >
                View Plans (From ₹299)
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#2865A5]/25 bg-gradient-to-br from-blue-50 to-white p-8 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2865A5] px-3 py-1 text-xs font-bold text-white">
                <Building2 className="h-3.5 w-3.5" />
                For Hospitals, Clinics &amp; Labs
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-[#103C2E]">
                Hire Verified Medical Talent Faster
              </h3>
              <p className="mt-2 text-sm text-[#77827C]">
                Post roles, search pre-verified doctors, nurses, and lab
                technicians, shortlist candidates, and manage hiring workflows.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/register?role=EMPLOYER"
                className="rounded-xl bg-[#2865A5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1e4f82]"
              >
                Register Organisation
              </Link>
              <Link
                href="/employers"
                className="rounded-xl border border-[#2865A5] px-5 py-2.5 text-sm font-bold text-[#2865A5] hover:bg-blue-50"
              >
                Explore Employer Tools
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
