"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Briefcase } from "lucide-react";
import { JOB_TYPES } from "@/lib/constants";

export function HomeSearchBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("ALL");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (location.trim()) params.set("location", location.trim());
    if (jobType !== "ALL") params.set("jobType", jobType);
    router.push(`/jobs?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSearch}
      className="mt-8 rounded-2xl border border-[#E1E9E4] bg-white p-2.5 shadow-lg shadow-emerald-950/5"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
        <div className="md:col-span-5 flex items-center gap-2.5 rounded-xl bg-[#F5F8F6] px-3.5 py-2.5">
          <Search className="h-4.5 w-4.5 text-[#126B46] shrink-0" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Job title or specialty (e.g. Staff Nurse, Cardiologist)"
            className="w-full bg-transparent text-sm text-[#24352D] placeholder:text-[#77827C] outline-none"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2.5 rounded-xl bg-[#F5F8F6] px-3.5 py-2.5">
          <MapPin className="h-4.5 w-4.5 text-[#126B46] shrink-0" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Bengaluru)"
            className="w-full bg-transparent text-sm text-[#24352D] placeholder:text-[#77827C] outline-none"
          />
        </div>

        <div className="md:col-span-2 flex items-center gap-2 rounded-xl bg-[#F5F8F6] px-3 py-2.5">
          <Briefcase className="h-4 w-4 text-[#126B46] shrink-0" />
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="w-full bg-transparent text-sm text-[#24352D] outline-none"
          >
            <option value="ALL">All Types</option>
            {JOB_TYPES.map((jt) => (
              <option key={jt.value} value={jt.value}>
                {jt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full h-full rounded-xl bg-[#126B46] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#103C2E] cursor-pointer"
          >
            Search Jobs
          </button>
        </div>
      </div>
    </form>
  );
}

