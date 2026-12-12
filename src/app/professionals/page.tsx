"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Star,
  MapPin,
  UserPlus,
  Check,
  Award,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { apiFetch } from "@/lib/api";

interface ProCard {
  id: string;
  userId: string;
  fullName: string;
  professionalTitle: string;
  professionalCategory: string;
  specialty: string;
  qualification: string;
  yearsOfExperience: number;
  location: string;
  verificationStatus: string;
  averageRating: number;
  reviewCount: number;
  connectionStatus: string | null;
}

const FILTER_TABS = [
  "All",
  "Doctors",
  "Nursing",
  "Allied Health",
  "Pharmacy",
  "Laboratory",
];

export default function ProfessionalsPage() {
  const [specialty, setSpecialty] = useState("All");
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [minExp, setMinExp] = useState("0");
  const [topRatedOnly, setTopRatedOnly] = useState(true);
  const [pros, setPros] = useState<ProCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const loadPros = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (specialty !== "All") params.set("specialty", specialty);
      if (q) params.set("q", q);
      if (location) params.set("location", location);
      if (Number(minExp) > 0) params.set("minExp", minExp);
      if (topRatedOnly) params.set("topRated", "true");

      const res = await apiFetch(`/api/professionals?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load professionals");
      const data = await res.json();
      setPros(data.professionals || []);
    } catch {
      setPros([]);
    } finally {
      setLoading(false);
    }
  }, [specialty, q, location, minExp, topRatedOnly]);

  useEffect(() => {
    loadPros();
  }, [loadPros]);

  async function handleConnect(targetUserId: string) {
    setMsg("");
    const res = await apiFetch("/api/network/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SEND", targetUserId }),
    });
    if (res.status === 401) {
      setMsg("Please log in to connect with healthcare professionals.");
      return;
    }
    if (res.ok) {
      setPros((prev) =>
        prev.map((p) =>
          p.userId === targetUserId ? { ...p, connectionStatus: "PENDING" } : p
        )
      );
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2A900]/15 px-3 py-1 text-xs font-bold text-[#103C2E]">
              <Award className="h-3.5 w-3.5 text-[#F2A900]" />
              Verified Healthcare Directory
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#103C2E]">
              Top-Rated Healthcare Professionals
            </h1>
            <p className="mt-1 text-sm text-[#77827C]">
              Discover verified doctors, nurses, pharmacists, and lab specialists
              with authentic peer &amp; employer ratings.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-[#E1E9E4] bg-white px-4 py-2.5 text-xs font-bold text-[#24352D] cursor-pointer">
            <input
              type="checkbox"
              checked={topRatedOnly}
              onChange={(e) => setTopRatedOnly(e.target.checked)}
              className="rounded text-[#126B46]"
            />
            Verified Top-Rated Only
          </label>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSpecialty(tab)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                specialty === tab
                  ? "bg-[#126B46] text-white shadow-xs"
                  : "bg-white border border-[#E1E9E4] text-[#24352D] hover:border-[#198754]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-2xl border border-[#E1E9E4] bg-white p-4 mb-6 shadow-xs">
          <div className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-[#F5F8F6] px-3.5 py-2">
            <Search className="h-4 w-4 text-[#126B46]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, qualification, title, or skill..."
              className="w-full bg-transparent text-xs sm:text-sm outline-none"
            />
          </div>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by location..."
            className="rounded-xl bg-[#F5F8F6] px-3.5 py-2 text-xs sm:text-sm outline-none"
          />
          <select
            value={minExp}
            onChange={(e) => setMinExp(e.target.value)}
            className="rounded-xl bg-[#F5F8F6] px-3.5 py-2 text-xs sm:text-sm outline-none"
          >
            <option value="0">Any Experience</option>
            <option value="2">2+ Years</option>
            <option value="5">5+ Years</option>
            <option value="8">8+ Years</option>
          </select>
        </div>

        {msg && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 flex items-center justify-between">
            <span>{msg}</span>
            <Link href="/login" className="underline font-bold">
              Sign in →
            </Link>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 rounded-2xl bg-white border border-[#E1E9E4] animate-pulse" />
            ))}
          </div>
        ) : pros.length === 0 ? (
          <div className="rounded-2xl border border-[#E1E9E4] bg-white p-12 text-center text-sm text-[#77827C]">
            No professionals matched your filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pros.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[#E1E9E4] bg-white p-6 shadow-xs transition hover:border-[#198754] hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#126B46] text-white font-bold">
                        {p.fullName
                          .split(" ")
                          .map((x) => x[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-[#24352D] flex items-center gap-1.5">
                          <span>{p.fullName}</span>
                          {p.verificationStatus === "VERIFIED" && (
                            <ShieldCheck className="h-4 w-4 text-[#198754]" />
                          )}
                        </h2>
                        <p className="text-xs font-semibold text-[#126B46]">
                          {p.professionalTitle || p.professionalCategory}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-[#77827C]">
                    {p.qualification || p.specialty}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-[#24352D]">
                      <Star className="h-3.5 w-3.5 fill-[#F2A900] text-[#F2A900]" />
                      {p.averageRating.toFixed(1)}
                      <span className="font-normal text-[#77827C]">
                        ({p.reviewCount} reviews)
                      </span>
                    </span>
                    <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#126B46]">
                      {p.yearsOfExperience} yrs exp
                    </span>
                    {p.location && (
                      <span className="inline-flex items-center gap-1 text-[#77827C]">
                        <MapPin className="h-3.5 w-3.5" />
                        {p.location}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E1E9E4] flex items-center gap-2.5">
                  <Link
                    href={`/professionals/${p.id}`}
                    className="flex-1 rounded-xl bg-[#126B46] py-2 text-center text-xs font-bold text-white hover:bg-[#103C2E]"
                  >
                    View Portfolio
                  </Link>
                  <button
                    type="button"
                    disabled={Boolean(p.connectionStatus)}
                    onClick={() => handleConnect(p.userId)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E1E9E4] px-3.5 py-2 text-xs font-bold text-[#24352D] hover:border-[#198754] disabled:opacity-60"
                  >
                    {p.connectionStatus === "ACCEPTED" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#198754]" />
                        Connected
                      </>
                    ) : p.connectionStatus === "PENDING" ? (
                      "Requested"
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        Connect
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}

