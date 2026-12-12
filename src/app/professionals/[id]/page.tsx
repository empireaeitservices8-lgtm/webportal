"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  Star,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  Users,
  MessageSquare,
  UserPlus,
  FileText,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatDate } from "@/lib/constants";
import { apiFetch, resolveMediaUrl } from "@/lib/api";

interface PortfolioData {
  id: string;
  userId: string;
  fullName: string;
  professionalTitle: string;
  professionalCategory: string;
  specialty: string;
  qualification: string;
  yearsOfExperience: number;
  currentOrganisation: string;
  location: string;
  summary: string;
  skills: string[];
  availability: string;
  preferredJobType: string;
  medicalCouncilReg: string | null;
  verificationStatus: string;
  averageRating: number;
  reviewCount: number;
  contactEmail: string | null;
  contactPhone: string | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
  connectionsCount: number;
  connectionStatus: string | null;
  experiences: Array<{
    id: string;
    title: string;
    organisation: string;
    location: string;
    startDate: string;
    endDate: string | null;
    isCurrent: boolean;
    description: string;
  }>;
  educations: Array<{
    id: string;
    degree: string;
    institution: string;
    fieldOfStudy: string;
    startYear: string;
    endYear: string | null;
  }>;
  verifiedCredentials: Array<{
    id: string;
    docType: string;
    title: string;
    issuer: string;
    documentNumber: string;
  }>;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    reviewer: {
      fullName: string;
      employerProfile?: { organisationName: string } | null;
    };
  }>;
}

export default function ProfessionalPortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  async function loadPortfolio() {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/professionals/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Portfolio unavailable");
      else setPortfolio(data.portfolio);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPortfolio();
  }, [id]);

  async function startChat() {
    if (!portfolio) return;
    setActionMsg("");
    const res = await apiFetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId: portfolio.userId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsg(data.error || "Please log in with an active plan to chat.");
      return;
    }
    router.push(`/messages?c=${data.conversationId}`);
  }

  async function sendConnect() {
    if (!portfolio) return;
    const res = await apiFetch("/api/network/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SEND", targetUserId: portfolio.userId }),
    });
    if (res.ok) {
      setPortfolio((p) => (p ? { ...p, connectionStatus: "PENDING" } : p));
    } else {
      setActionMsg("Please log in to connect.");
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!portfolio) return;
    setActionMsg("");
    const res = await apiFetch(`/api/professionals/${portfolio.id}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsg(data.error || "Unable to post review.");
      return;
    }
    setComment("");
    await loadPortfolio();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/professionals"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#126B46] hover:underline mb-5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Professionals Directory
        </Link>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 border border-[#E1E9E4] text-center text-sm text-[#77827C]">
            Loading portfolio...
          </div>
        ) : error || !portfolio ? (
          <div className="rounded-3xl bg-white p-10 border border-[#E1E9E4] text-center text-sm text-red-600">
            {error || "Portfolio not found"}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#126B46] to-[#198754] text-white text-xl font-extrabold">
                    {portfolio.fullName
                      .split(" ")
                      .map((s) => s[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-2xl font-extrabold text-[#103C2E]">
                        {portfolio.fullName}
                      </h1>
                      {portfolio.verificationStatus === "VERIFIED" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-bold text-[#126B46]">
                          <ShieldCheck className="h-4 w-4" />
                          Verified Professional
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                          Verification {portfolio.verificationStatus}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#126B46]">
                      {portfolio.professionalTitle || portfolio.professionalCategory}
                    </p>
                    <p className="mt-1 text-xs text-[#77827C]">
                      {portfolio.qualification} • {portfolio.currentOrganisation}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#24352D]">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-4 w-4 fill-[#F2A900] text-[#F2A900]" />
                        {portfolio.averageRating.toFixed(1)} ({portfolio.reviewCount}{" "}
                        reviews)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-[#126B46]" />
                        {portfolio.location || "India"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-4 w-4 text-[#2865A5]" />
                        {portfolio.connectionsCount} connections
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={startChat}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#126B46] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#103C2E]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Message
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(portfolio.connectionStatus)}
                    onClick={sendConnect}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E1E9E4] bg-white px-4 py-2.5 text-xs font-bold text-[#24352D] hover:border-[#198754] disabled:opacity-60"
                  >
                    <UserPlus className="h-4 w-4" />
                    {portfolio.connectionStatus || "Connect"}
                  </button>
                  {portfolio.resumeUrl && (
                    <a
                      href={resolveMediaUrl(portfolio.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#2865A5]/30 bg-blue-50 px-4 py-2.5 text-xs font-bold text-[#2865A5]"
                    >
                      <FileText className="h-4 w-4" />
                      Download CV
                    </a>
                  )}
                </div>
              </div>

              {actionMsg && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
                  {actionMsg}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-6">
                {/* About */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-2">
                    About
                  </h2>
                  <p className="text-sm text-[#24352D] leading-relaxed">
                    {portfolio.summary || "No professional summary added yet."}
                  </p>
                </div>

                {/* Experience */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-4 flex items-center gap-2">
                    <Briefcase className="h-4.5 w-4.5 text-[#126B46]" />
                    Clinical Experience ({portfolio.yearsOfExperience} Years)
                  </h2>
                  {portfolio.experiences.length === 0 ? (
                    <p className="text-xs text-[#77827C]">No experience entries listed.</p>
                  ) : (
                    <div className="space-y-4">
                      {portfolio.experiences.map((exp) => (
                        <div
                          key={exp.id}
                          className="border-l-2 border-[#198754]/30 pl-4"
                        >
                          <h3 className="text-sm font-bold text-[#24352D]">{exp.title}</h3>
                          <p className="text-xs font-semibold text-[#126B46]">
                            {exp.organisation} {exp.location && `• ${exp.location}`}
                          </p>
                          <p className="text-[11px] text-[#77827C] mt-0.5">
                            {exp.startDate} – {exp.isCurrent ? "Present" : exp.endDate || "N/A"}
                          </p>
                          {exp.description && (
                            <p className="mt-1.5 text-xs text-[#77827C]">{exp.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Education */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-4 flex items-center gap-2">
                    <GraduationCap className="h-4.5 w-4.5 text-[#126B46]" />
                    Education
                  </h2>
                  {portfolio.educations.length === 0 ? (
                    <p className="text-xs text-[#77827C]">No education entries listed.</p>
                  ) : (
                    <div className="space-y-3">
                      {portfolio.educations.map((edu) => (
                        <div key={edu.id} className="rounded-2xl bg-[#F5F8F6] p-4">
                          <p className="text-sm font-bold text-[#24352D]">{edu.degree}</p>
                          <p className="text-xs font-semibold text-[#126B46]">
                            {edu.institution}
                          </p>
                          <p className="text-[11px] text-[#77827C]">
                            {edu.fieldOfStudy} ({edu.startYear} – {edu.endYear || "Present"})
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Ratings & Reviews */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-4">
                    Ratings &amp; Reviews ({portfolio.reviewCount})
                  </h2>

                  <div className="space-y-3 mb-6">
                    {portfolio.reviews.length === 0 ? (
                      <p className="text-xs text-[#77827C]">No reviews yet.</p>
                    ) : (
                      portfolio.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6]/50 p-4"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-[#24352D]">
                              {rev.reviewer.employerProfile?.organisationName ||
                                rev.reviewer.fullName}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F2A900]">
                              <Star className="h-3.5 w-3.5 fill-current" />
                              {rev.rating}.0
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-[#24352D]">{rev.comment}</p>
                          <p className="mt-1 text-[10px] text-[#77827C]">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={submitReview}
                    className="rounded-2xl border border-[#E1E9E4] bg-[#F5F8F6] p-4 space-y-3"
                  >
                    <p className="text-xs font-bold text-[#24352D]">
                      Leave a Rating &amp; Endorsement
                    </p>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= rating
                                ? "fill-[#F2A900] text-[#F2A900]"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share feedback on clinical expertise or teamwork..."
                      className="w-full rounded-xl border border-[#E1E9E4] bg-white p-3 text-xs outline-none focus:border-[#198754]"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#126B46] px-4 py-2 text-xs font-bold text-white hover:bg-[#103C2E]"
                    >
                      Submit Review
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Sidebar */}
              <div className="lg:col-span-4 space-y-6">
                {/* Verified Credentials & Medical Council Reg */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-3 flex items-center gap-2">
                    <Award className="h-4.5 w-4.5 text-[#198754]" />
                    Verified Credentials
                  </h2>
                  {portfolio.medicalCouncilReg && (
                    <div className="mb-3 rounded-xl bg-[#E8F4EE] p-3 text-xs">
                      <p className="font-bold text-[#126B46]">
                        Medical / Council Registration
                      </p>
                      <p className="mt-0.5 font-mono text-[#24352D]">
                        {portfolio.medicalCouncilReg}
                      </p>
                    </div>
                  )}
                  {portfolio.verifiedCredentials.length === 0 ? (
                    <p className="text-xs text-[#77827C]">
                      No verified certificates published yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {portfolio.verifiedCredentials.map((cred) => (
                        <div
                          key={cred.id}
                          className="rounded-xl border border-[#E1E9E4] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-[#24352D]">{cred.title}</p>
                            <ShieldCheck className="h-4 w-4 text-[#198754] shrink-0" />
                          </div>
                          <p className="text-[11px] text-[#77827C] mt-0.5">
                            {cred.issuer} {cred.documentNumber && `• ${cred.documentNumber}`}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Skills */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-3">
                    Clinical Skills
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {portfolio.skills.length === 0 ? (
                      <p className="text-xs text-[#77827C]">No skills listed.</p>
                    ) : (
                      portfolio.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-semibold text-[#126B46]"
                        >
                          {skill}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Availability & Contact */}
                <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-2 text-xs">
                  <h2 className="text-base font-extrabold text-[#103C2E] mb-2">
                    Availability &amp; Contact
                  </h2>
                  <p>
                    <span className="text-[#77827C]">Availability:</span>{" "}
                    <strong>{portfolio.availability}</strong>
                  </p>
                  <p>
                    <span className="text-[#77827C]">Preferred Type:</span>{" "}
                    <strong>{portfolio.preferredJobType}</strong>
                  </p>
                  {portfolio.contactEmail ? (
                    <>
                      <p>
                        <span className="text-[#77827C]">Email:</span>{" "}
                        <strong>{portfolio.contactEmail}</strong>
                      </p>
                      <p>
                        <span className="text-[#77827C]">Phone:</span>{" "}
                        <strong>{portfolio.contactPhone}</strong>
                      </p>
                    </>
                  ) : (
                    <p className="text-[11px] text-[#77827C] pt-1">
                      Direct contact details are hidden by user privacy settings. Use
                      Message to connect.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}

