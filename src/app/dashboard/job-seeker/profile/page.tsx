"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Save,
  Upload,
  Plus,
  Trash2,
  ShieldCheck,
  ExternalLink,
  FileText,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch, resolveMediaUrl } from "@/lib/api";
import {
  SPECIALTIES,
  PROFESSIONAL_CATEGORIES,
  VERIFICATION_BADGE,
} from "@/lib/constants";

interface ProfilePayload {
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  };
  profile: {
    id: string;
    professionalCategory: string;
    professionalTitle: string;
    specialty: string;
    qualification: string;
    yearsOfExperience: number;
    currentOrganisation: string;
    location: string;
    contactEmail: string;
    contactPhone: string;
    summary: string;
    skills: string;
    availability: string;
    preferredJobType: string;
    resumeUrl: string | null;
    resumeFileName: string | null;
    medicalCouncilReg: string | null;
    verificationStatus: keyof typeof VERIFICATION_BADGE;
    isPublic: boolean;
    showContactInfo: boolean;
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
  };
  credentials: Array<{
    id: string;
    docType: string;
    title: string;
    issuer: string;
    documentNumber: string;
    fileUrl: string;
    fileName: string;
    verificationStatus: keyof typeof VERIFICATION_BADGE;
    rejectionReason: string | null;
  }>;
  profileStrength: {
    percentage: number;
    checks: Array<{ key: string; label: string; done: boolean }>;
  };
}

export default function JobSeekerProfilePage() {
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  // Editable fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [professionalTitle, setProfessionalTitle] = useState("");
  const [professionalCategory, setProfessionalCategory] = useState("Doctors");
  const [specialty, setSpecialty] = useState("Doctors");
  const [qualification, setQualification] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState(0);
  const [currentOrganisation, setCurrentOrganisation] = useState("");
  const [location, setLocation] = useState("");
  const [summary, setSummary] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [availability, setAvailability] = useState("Immediate");
  const [preferredJobType, setPreferredJobType] = useState("Full Time");
  const [medicalCouncilReg, setMedicalCouncilReg] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [showContactInfo, setShowContactInfo] = useState(false);

  // Experience form
  const [expTitle, setExpTitle] = useState("");
  const [expOrg, setExpOrg] = useState("");
  const [expStart, setExpStart] = useState("");
  const [expEnd, setExpEnd] = useState("");
  const [expCurrent, setExpCurrent] = useState(false);

  // Education form
  const [eduDegree, setEduDegree] = useState("");
  const [eduInst, setEduInst] = useState("");
  const [eduStart, setEduStart] = useState("");
  const [eduEnd, setEduEnd] = useState("");

  // Credential upload form
  const [docType, setDocType] = useState("LICENCE");
  const [docTitle, setDocTitle] = useState("");
  const [docIssuer, setDocIssuer] = useState("");
  const [docNumber, setDocNumber] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    const res = await apiFetch("/api/job-seeker/profile", { cache: "no-store" });
    if (res.ok) {
      const payload: ProfilePayload = await res.json();
      setData(payload);
      setFullName(payload.user.fullName);
      setPhone(payload.user.phone || "");
      const p = payload.profile;
      setProfessionalTitle(p.professionalTitle);
      setProfessionalCategory(p.professionalCategory);
      setSpecialty(p.specialty);
      setQualification(p.qualification);
      setYearsOfExperience(p.yearsOfExperience);
      setCurrentOrganisation(p.currentOrganisation);
      setLocation(p.location);
      setSummary(p.summary);
      try {
        setSkillsText((JSON.parse(p.skills || "[]") as string[]).join(", "));
      } catch {
        setSkillsText("");
      }
      setAvailability(p.availability);
      setPreferredJobType(p.preferredJobType);
      setMedicalCouncilReg(p.medicalCouncilReg || "");
      setIsPublic(p.isPublic);
      setShowContactInfo(p.showContactInfo);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await apiFetch("/api/job-seeker/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        phone,
        professionalTitle,
        professionalCategory,
        specialty,
        qualification,
        yearsOfExperience,
        currentOrganisation,
        location,
        contactEmail: data?.user.email,
        contactPhone: phone,
        summary,
        skills,
        availability,
        preferredJobType,
        medicalCouncilReg,
        isPublic,
        showContactInfo,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setMsg("Profile & portfolio updated successfully!");
      load();
    } else {
      setMsg("Failed to save profile.");
    }
  }

  async function uploadResume(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("docType", "RESUME");
    fd.append("title", "Professional Resume / CV");
    const res = await apiFetch("/api/credentials", { method: "POST", body: fd });
    if (res.ok) {
      setMsg("Resume uploaded and linked to your profile.");
      load();
    }
  }

  async function uploadCredential(e: React.FormEvent) {
    e.preventDefault();
    if (!docTitle || !docFile) return;
    const fd = new FormData();
    fd.append("file", docFile);
    fd.append("docType", docType);
    fd.append("title", docTitle);
    fd.append("issuer", docIssuer);
    fd.append("documentNumber", docNumber);

    const res = await apiFetch("/api/credentials", { method: "POST", body: fd });
    const d = await res.json();
    if (res.ok) {
      setDocTitle("");
      setDocIssuer("");
      setDocNumber("");
      setDocFile(null);
      setMsg("Credential uploaded and submitted for Admin verification.");
      load();
    } else {
      setMsg(d.error || "Upload failed");
    }
  }

  async function addExperience(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/api/job-seeker/experience", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: expTitle,
        organisation: expOrg,
        startDate: expStart,
        endDate: expEnd,
        isCurrent: expCurrent,
      }),
    });
    if (res.ok) {
      setExpTitle("");
      setExpOrg("");
      setExpStart("");
      setExpEnd("");
      setExpCurrent(false);
      load();
    }
  }

  async function deleteExperience(id: string) {
    await apiFetch(`/api/job-seeker/experience?id=${id}`, { method: "DELETE" });
    load();
  }

  async function addEducation(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiFetch("/api/job-seeker/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        degree: eduDegree,
        institution: eduInst,
        startYear: eduStart,
        endYear: eduEnd,
      }),
    });
    if (res.ok) {
      setEduDegree("");
      setEduInst("");
      setEduStart("");
      setEduEnd("");
      load();
    }
  }

  async function deleteEducation(id: string) {
    await apiFetch(`/api/job-seeker/education?id=${id}`, { method: "DELETE" });
    load();
  }

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8F6] text-sm text-[#77827C]">
        Loading profile...
      </div>
    );
  }

  const verBadge = VERIFICATION_BADGE[data.profile.verificationStatus];

  return (
    <DashboardShell
      role="JOB_SEEKER"
      userName={data.user.fullName}
      userEmail={data.user.email}
      subtitle="My Profile, Portfolio & Credentials"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103C2E]">
              My Profile &amp; Portfolio
            </h1>
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-bold ${verBadge.color}`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {verBadge.label}
              </span>
              <span className="text-[#77827C]">
                Profile Strength: <strong>{data.profileStrength.percentage}%</strong>
              </span>
            </div>
          </div>

          <Link
            href={`/professionals/${data.profile.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#198754]/30 bg-white px-4 py-2 text-xs font-bold text-[#126B46] hover:bg-[#E8F4EE]"
          >
            View Public Portfolio <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#198754]/30 bg-[#E8F4EE] px-4 py-3 text-xs font-bold text-[#126B46]">
            {msg}
          </div>
        )}

        {/* Core Profile Form */}
        <form
          onSubmit={saveProfile}
          className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-extrabold text-[#103C2E]">
            Professional Details &amp; Privacy Settings
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Professional Title</label>
              <input
                type="text"
                value={professionalTitle}
                onChange={(e) => setProfessionalTitle(e.target.value)}
                placeholder="e.g. Senior ICU Nurse"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Category</label>
              <select
                value={professionalCategory}
                onChange={(e) => setProfessionalCategory(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              >
                {PROFESSIONAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Specialty</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Qualification</label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="MBBS, MD / B.Sc Nursing"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Current Organisation
              </label>
              <input
                type="text"
                value={currentOrganisation}
                onChange={(e) => setCurrentOrganisation(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Availability</label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              >
                <option>Immediate</option>
                <option>2 Weeks</option>
                <option>1 Month</option>
                <option>Locum Only</option>
                <option>Not Available</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Preferred Job Type
              </label>
              <select
                value={preferredJobType}
                onChange={(e) => setPreferredJobType(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              >
                <option>Full Time</option>
                <option>Part Time</option>
                <option>Locum</option>
                <option>Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Medical / Council Reg #
              </label>
              <input
                type="text"
                value={medicalCouncilReg}
                onChange={(e) => setMedicalCouncilReg(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="ICU Care, ACLS, Patient Triage"
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Professional Summary / About
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              Publish portfolio in public directory
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showContactInfo}
                onChange={(e) => setShowContactInfo(e.target.checked)}
              />
              Show contact email &amp; phone on public portfolio
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#198754] bg-[#E8F4EE]/50 px-4 py-2 text-xs font-bold text-[#126B46] cursor-pointer">
              <Upload className="h-4 w-4" />
              {data.profile.resumeFileName
                ? `Resume: ${data.profile.resumeFileName} (Replace)`
                : "Upload Resume (PDF/DOC)"}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadResume(f);
                }}
              />
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#126B46] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#103C2E]"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>

        {/* Credential Verification Uploads */}
        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-[#103C2E]">
              Licences, Council Registrations &amp; Certificates (Credential Verification)
            </h2>
            <p className="text-xs text-[#77827C]">
              Upload licences, medical council registration, and educational/experience certificates for Admin verification.
            </p>
          </div>

          <form
            onSubmit={uploadCredential}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-2xl bg-[#F5F8F6] p-4"
          >
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
            >
              <option value="LICENCE">Professional Licence</option>
              <option value="MEDICAL_COUNCIL_REG">Medical Council Reg</option>
              <option value="EDUCATIONAL_CERT">Educational Certificate</option>
              <option value="EXPERIENCE_CERT">Experience Certificate</option>
              <option value="OTHER">Other Credential</option>
            </select>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Document Title *"
              className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={docIssuer}
              onChange={(e) => setDocIssuer(e.target.value)}
              placeholder="Issuing Council / Univ"
              className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="Reg / Certificate #"
              className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <label className="flex-1 flex items-center justify-center rounded-xl border border-dashed border-[#126B46] bg-white px-2 py-2 text-[11px] font-bold text-[#126B46] cursor-pointer truncate">
                {docFile ? docFile.name.slice(0, 12) : "Choose File"}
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
                className="rounded-xl bg-[#126B46] px-3 py-2 text-xs font-bold text-white"
              >
                Upload
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#E1E9E4]">
            {data.credentials.map((c) => {
              const badge = VERIFICATION_BADGE[c.verificationStatus];
              return (
                <div
                  key={c.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#24352D] flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#126B46]" />
                      {c.title}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                    </p>
                    <p className="text-[11px] text-[#77827C] mt-0.5">
                      {c.docType} • {c.issuer} {c.documentNumber && `• ${c.documentNumber}`}
                    </p>
                    {c.rejectionReason && (
                      <p className="text-[11px] font-semibold text-red-600 mt-0.5">
                        Rejection Reason: {c.rejectionReason}
                      </p>
                    )}
                  </div>
                  <a
                    href={resolveMediaUrl(c.fileUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#E1E9E4] px-3 py-1.5 font-bold text-[#126B46] hover:bg-[#E8F4EE]"
                  >
                    Preview
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Work Experience & Education */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#103C2E]">
              Work Experience
            </h2>
            <form onSubmit={addExperience} className="space-y-2.5 bg-[#F5F8F6] p-4 rounded-2xl">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="Role Title *"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={expOrg}
                  onChange={(e) => setExpOrg(e.target.value)}
                  placeholder="Hospital / Org *"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={expStart}
                  onChange={(e) => setExpStart(e.target.value)}
                  placeholder="Start (e.g. 2021-04)"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  disabled={expCurrent}
                  value={expEnd}
                  onChange={(e) => setExpEnd(e.target.value)}
                  placeholder="End (or Current)"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={expCurrent}
                    onChange={(e) => setExpCurrent(e.target.checked)}
                  />
                  Currently working here
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </form>
            <div className="space-y-2">
              {data.profile.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between rounded-xl border border-[#E1E9E4] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#24352D]">{exp.title}</p>
                    <p className="text-[#77827C]">
                      {exp.organisation} ({exp.startDate} –{" "}
                      {exp.isCurrent ? "Present" : exp.endDate})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteExperience(exp.id)}
                    className="text-red-500 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-extrabold text-[#103C2E]">
              Education
            </h2>
            <form onSubmit={addEducation} className="space-y-2.5 bg-[#F5F8F6] p-4 rounded-2xl">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={eduDegree}
                  onChange={(e) => setEduDegree(e.target.value)}
                  placeholder="Degree / Diploma *"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={eduInst}
                  onChange={(e) => setEduInst(e.target.value)}
                  placeholder="Institution *"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={eduStart}
                  onChange={(e) => setEduStart(e.target.value)}
                  placeholder="Start Year *"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={eduEnd}
                  onChange={(e) => setEduEnd(e.target.value)}
                  placeholder="End Year"
                  className="rounded-xl border border-[#E1E9E4] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#126B46] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </form>
            <div className="space-y-2">
              {data.profile.educations.map((edu) => (
                <div
                  key={edu.id}
                  className="flex items-center justify-between rounded-xl border border-[#E1E9E4] p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#24352D]">{edu.degree}</p>
                    <p className="text-[#77827C]">
                      {edu.institution} ({edu.startYear} – {edu.endYear || "Present"})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteEducation(edu.id)}
                    className="text-red-500 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

