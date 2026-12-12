"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShieldCheck,
  Star,
  Bookmark,
  MessageSquare,
  Send,
  BookmarkCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { SPECIALTIES } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

interface TalentCard {
  id: string;
  userId: string;
  fullName: string;
  professionalTitle: string;
  specialty: string;
  qualification: string;
  yearsOfExperience: number;
  location: string;
  availability: string;
  verificationStatus: string;
  averageRating: number;
  isShortlisted: boolean;
}

interface SavedSearchItem {
  id: string;
  name: string;
  filtersJson: string;
}

export default function EmployerTalentSearchPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [canTalentSearch, setCanTalentSearch] = useState(true);
  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [minExp, setMinExp] = useState("0");
  const [location, setLocation] = useState("");
  const [availability, setAvailability] = useState("All");
  const [rating4plus, setRating4plus] = useState(false);

  const [candidates, setCandidates] = useState<TalentCard[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>([]);
  const [myJobs, setMyJobs] = useState<Array<{ id: string; title: string }>>([]);
  const [inviteTarget, setInviteTarget] = useState<TalentCard | null>(null);
  const [inviteJobId, setInviteJobId] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");
  const [searchName, setSearchName] = useState("");
  const [msg, setMsg] = useState("");

  const loadTalent = useCallback(async () => {
    const params = new URLSearchParams({ mode: "talent" });
    if (q) params.set("q", q);
    if (specialty !== "All") params.set("specialty", specialty);
    if (Number(minExp) > 0) params.set("minExp", minExp);
    if (location) params.set("location", location);
    if (availability !== "All") params.set("availability", availability);
    if (rating4plus) params.set("rating4plus", "true");

    const res = await apiFetch(`/api/professionals?${params.toString()}`, {
      cache: "no-store",
    });
    const d = await res.json();
    setCandidates(d.professionals || []);
  }, [q, specialty, minExp, location, availability, rating4plus]);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/employer/saved-searches", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/jobs?mine=true", { cache: "no-store" }).then((r) => r.json()),
    ]).then(([me, ss, jobs]) => {
      setUser(me.user || null);
      setCanTalentSearch(Boolean(me.subscription?.plan?.canTalentSearch));
      setSavedSearches(ss.searches || []);
      const approved = (jobs.jobs || []).filter(
        (j: { status: string }) => j.status === "APPROVED"
      );
      setMyJobs(approved);
      if (approved[0]) setInviteJobId(approved[0].id);
    });
  }, []);

  useEffect(() => {
    loadTalent();
  }, [loadTalent]);

  async function toggleShortlist(c: TalentCard) {
    setMsg("");
    const res = await fetch(
      c.isShortlisted
        ? `/api/employer/shortlist?jobSeekerId=${c.id}`
        : "/api/employer/shortlist",
      {
        method: c.isShortlisted ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: c.isShortlisted ? undefined : JSON.stringify({ jobSeekerId: c.id }),
      }
    );
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || "Unable to shortlist.");
      return;
    }
    setCandidates((prev) =>
      prev.map((p) =>
        p.id === c.id ? { ...p, isShortlisted: !p.isShortlisted } : p
      )
    );
  }

  async function sendInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteTarget) return;
    const res = await apiFetch("/api/employer/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobSeekerId: inviteTarget.id,
        jobId: inviteJobId || null,
        message: inviteMessage,
      }),
    });
    const d = await res.json();
    if (!res.ok) setMsg(d.error || "Failed to send invite.");
    else setMsg(`Invitation sent to ${inviteTarget.fullName}!`);
    setInviteTarget(null);
    setInviteMessage("");
  }

  async function startChat(recipientId: string) {
    const res = await apiFetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || "Upgrade to Business or Enterprise to chat.");
      return;
    }
    router.push(`/dashboard/employer/messages?c=${d.conversationId}`);
  }

  async function saveCurrentSearch() {
    if (!searchName.trim()) return;
    const res = await apiFetch("/api/employer/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: searchName,
        filters: { q, specialty, minExp, location, availability, rating4plus },
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setSavedSearches((prev) => [d.search, ...prev]);
      setSearchName("");
    }
  }

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || "Employer"}
      userEmail={user?.email || ""}
      subtitle="Talent Search"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <Search className="h-6 w-6 text-[#2865A5]" />
              Talent Search &amp; Candidate Discovery
            </h1>
            <p className="text-sm text-[#77827C]">
              Search verified healthcare professionals, shortlist, message, or invite to apply.
            </p>
          </div>
          {!canTalentSearch && (
            <Link
              href="/plans?tab=EMPLOYER"
              className="rounded-xl bg-[#F2A900] px-4 py-2 text-xs font-extrabold text-[#103C2E]"
            >
              Upgrade to Business / Enterprise
            </Link>
          )}
        </div>

        {msg && (
          <div className="rounded-xl border border-[#2865A5]/30 bg-blue-50 px-4 py-3 text-xs font-bold text-[#2865A5]">
            {msg}
          </div>
        )}

        {/* Filters */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, qualification..."
              className="lg:col-span-2 rounded-xl bg-[#F5F8F6] px-3.5 py-2 text-xs outline-none"
            />
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
            >
              <option value="All">All Specialties</option>
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={minExp}
              onChange={(e) => setMinExp(e.target.value)}
              className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
            >
              <option value="0">Any Experience</option>
              <option value="2">2+ Years</option>
              <option value="5">5+ Years</option>
              <option value="8">8+ Years</option>
            </select>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location..."
              className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
            />
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="rounded-xl bg-[#F5F8F6] px-3 py-2 text-xs outline-none"
            >
              <option value="All">Any Availability</option>
              <option value="Immediate">Immediate</option>
              <option value="2 Weeks">2 Weeks</option>
              <option value="1 Month">1 Month</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E1E9E4]">
            <label className="flex items-center gap-2 text-xs font-bold text-[#24352D] cursor-pointer">
              <input
                type="checkbox"
                checked={rating4plus}
                onChange={(e) => setRating4plus(e.target.checked)}
              />
              Rating 4+ Only
            </label>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Save this search as..."
                className="rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-1.5 text-xs outline-none"
              />
              <button
                type="button"
                onClick={saveCurrentSearch}
                className="inline-flex items-center gap-1 rounded-xl bg-[#2865A5] px-3 py-1.5 text-xs font-bold text-white"
              >
                <BookmarkCheck className="h-3.5 w-3.5" /> Save Search
              </button>
            </div>
          </div>

          {savedSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#77827C]">Saved Searches:</span>
              {savedSearches.map((ss) => (
                <button
                  key={ss.id}
                  type="button"
                  onClick={() => {
                    const f = JSON.parse(ss.filtersJson);
                    setQ(f.q || "");
                    setSpecialty(f.specialty || "All");
                    setMinExp(f.minExp || "0");
                    setLocation(f.location || "");
                    setAvailability(f.availability || "All");
                    setRating4plus(Boolean(f.rating4plus));
                  }}
                  className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-[#2865A5] hover:bg-blue-100"
                >
                  {ss.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Talent Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {candidates.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-[#E1E9E4] bg-white p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#126B46] text-white font-bold text-sm">
                      {c.fullName
                        .split(" ")
                        .map((x) => x[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#24352D] flex items-center gap-1">
                        {c.fullName}
                        {c.verificationStatus === "VERIFIED" && (
                          <ShieldCheck className="h-4 w-4 text-[#198754]" />
                        )}
                      </h3>
                      <p className="text-xs font-semibold text-[#2865A5]">
                        {c.professionalTitle || c.specialty}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleShortlist(c)}
                    className={`rounded-lg border p-1.5 ${
                      c.isShortlisted
                        ? "border-[#126B46] bg-[#E8F4EE] text-[#126B46]"
                        : "border-[#E1E9E4] text-[#77827C]"
                    }`}
                    title="Shortlist Candidate"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${c.isShortlisted ? "fill-current" : ""}`}
                    />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#77827C]">
                  <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#126B46]">
                    {c.specialty}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-[#24352D]">
                    {c.yearsOfExperience} yrs exp
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#24352D]">
                    <Star className="h-3 w-3 fill-[#F2A900] text-[#F2A900]" />
                    {c.averageRating.toFixed(1)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#77827C]">
                  {c.location} • Availability: <strong>{c.availability}</strong>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E1E9E4] flex flex-wrap gap-2">
                <Link
                  href={`/professionals/${c.id}`}
                  className="flex-1 rounded-xl border border-[#E1E9E4] py-1.5 text-center text-xs font-bold text-[#24352D] hover:border-[#2865A5]"
                >
                  Portfolio
                </Link>
                <button
                  type="button"
                  onClick={() => startChat(c.userId)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#E8F4EE] px-3 py-1.5 text-xs font-bold text-[#126B46]"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Chat
                </button>
                <button
                  type="button"
                  onClick={() => setInviteTarget(c)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#2865A5] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Send className="h-3.5 w-3.5" /> Invite
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Invite Modal */}
        {inviteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-w-md w-full rounded-3xl bg-white p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-extrabold text-[#103C2E]">
                Invite {inviteTarget.fullName} to Apply
              </h3>
              <form onSubmit={sendInvite} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Select Active Job
                  </label>
                  <select
                    value={inviteJobId}
                    onChange={(e) => setInviteJobId(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs"
                  >
                    <option value="">General Opportunity</option>
                    {myJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Invitation Message
                  </label>
                  <textarea
                    rows={3}
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    placeholder="We were impressed by your verified portfolio and invite you to apply..."
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setInviteTarget(null)}
                    className="rounded-xl border border-[#E1E9E4] px-4 py-2 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#2865A5] px-4 py-2 text-xs font-bold text-white"
                  >
                    Send Invitation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

