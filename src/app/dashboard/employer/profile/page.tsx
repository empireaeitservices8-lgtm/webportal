"use client";

import { useEffect, useState, useCallback } from "react";
import { Building2, Save, Upload, ShieldCheck, FileText } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ORGANISATION_TYPES, VERIFICATION_BADGE } from "@/lib/constants";
import { apiFetch, resolveMediaUrl } from "@/lib/api";

interface EmployerProfileData {
  organisationName: string;
  organisationType: string;
  contactPerson: string;
  description: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  website: string;
  registrationNumber: string;
  verificationStatus: keyof typeof VERIFICATION_BADGE;
  rejectionReason: string | null;
}

export default function EmployerProfilePage() {
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [profile, setProfile] = useState<EmployerProfileData | null>(null);
  const [docs, setDocs] = useState<
    Array<{
      id: string;
      title: string;
      fileUrl: string;
      verificationStatus: keyof typeof VERIFICATION_BADGE;
      rejectionReason: string | null;
    }>
  >([]);
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [me, prof] = await Promise.all([
      apiFetch("/api/auth/me", { cache: "no-store" }).then((r) => r.json()),
      apiFetch("/api/employer/profile", { cache: "no-store" }).then((r) => r.json()),
    ]);
    setUser(me.user || null);
    setProfile(prof.profile || null);
    setDocs(prof.documents || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setMsg("");
    const res = await apiFetch("/api/employer/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    if (res.ok) setMsg("Organisation profile updated successfully.");
  }

  async function uploadDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!docTitle || !docFile) return;
    const fd = new FormData();
    fd.append("file", docFile);
    fd.append("docType", "ORG_REGISTRATION");
    fd.append("title", docTitle);
    const res = await apiFetch("/api/credentials", { method: "POST", body: fd });
    if (res.ok) {
      setDocTitle("");
      setDocFile(null);
      setMsg("Organisation document uploaded for Admin verification.");
      load();
    }
  }

  if (!profile) {
    return (
      <DashboardShell
        role="EMPLOYER"
        userName={user?.fullName || "Employer"}
        userEmail={user?.email || ""}
      >
        <div className="p-8 text-sm text-[#77827C]">Loading organisation...</div>
      </DashboardShell>
    );
  }

  const badge = VERIFICATION_BADGE[profile.verificationStatus];

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || profile.organisationName}
      userEmail={user?.email || ""}
      subtitle="Organisation Profile & Verification"
    >
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
              <Building2 className="h-6 w-6 text-[#2865A5]" />
              Organisation Profile
            </h1>
            <span
              className={`mt-1 inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-bold ${badge.color}`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Verification: {badge.label}
            </span>
          </div>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        <form
          onSubmit={saveProfile}
          className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">
                Organisation Name
              </label>
              <input
                type="text"
                value={profile.organisationName}
                onChange={(e) =>
                  setProfile({ ...profile, organisationName: e.target.value })
                }
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Organisation Type
              </label>
              <select
                value={profile.organisationType}
                onChange={(e) =>
                  setProfile({ ...profile, organisationType: e.target.value })
                }
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              >
                {ORGANISATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Contact Person</label>
              <input
                type="text"
                value={profile.contactPerson}
                onChange={(e) =>
                  setProfile({ ...profile, contactPerson: e.target.value })
                }
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Registration / NABH / NABL #
              </label>
              <input
                type="text"
                value={profile.registrationNumber}
                onChange={(e) =>
                  setProfile({ ...profile, registrationNumber: e.target.value })
                }
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Website</label>
              <input
                type="text"
                value={profile.website}
                onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">City</label>
              <input
                type="text"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">State</label>
              <input
                type="text"
                value={profile.state}
                onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Address</label>
            <input
              type="text"
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Description</label>
            <textarea
              rows={3}
              value={profile.description}
              onChange={(e) =>
                setProfile({ ...profile, description: e.target.value })
              }
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2865A5] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Save className="h-4 w-4" /> Save Organisation Details
            </button>
          </div>
        </form>

        {/* Organisation Verification Documents */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-[#103C2E]">
            Organisation Verification Documents
          </h2>
          <form onSubmit={uploadDoc} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Document Title (e.g. Clinical Establishment Cert)"
              className="rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-xs"
            />
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#2865A5] bg-blue-50/40 px-3 py-2 text-xs font-bold text-[#2865A5] cursor-pointer">
              <Upload className="h-4 w-4" />
              {docFile ? docFile.name.slice(0, 18) : "Select PDF / Image"}
              <input
                type="file"
                required
                accept=".pdf,.png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              />
            </label>
            <button
              type="submit"
              className="rounded-xl bg-[#2865A5] px-4 py-2 text-xs font-bold text-white"
            >
              Upload for Verification
            </button>
          </form>

          <div className="divide-y divide-[#E1E9E4]">
            {docs.map((d) => (
              <div
                key={d.id}
                className="py-3 flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 font-bold text-[#24352D]">
                  <FileText className="h-4 w-4 text-[#2865A5]" />
                  {d.title}
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] ${
                      VERIFICATION_BADGE[d.verificationStatus].color
                    }`}
                  >
                    {VERIFICATION_BADGE[d.verificationStatus].label}
                  </span>
                </span>
                <a
                  href={resolveMediaUrl(d.fileUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#2865A5] hover:underline"
                >
                  Preview
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

