"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle, Save, Send } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { SPECIALTIES, JOB_TYPES } from "@/lib/constants";
import { apiFetch } from "@/lib/api";

export default function EmployerPostJobPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ fullName: string; email: string } | null>(null);
  const [title, setTitle] = useState("");
  const [specialty, setSpecialty] = useState<string>(SPECIALTIES[0]);
  const [jobType, setJobType] = useState("FULL_TIME");
  const [experienceRequired, setExperienceRequired] = useState("2-5 Years");
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [location, setLocation] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [qualification, setQualification] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  async function submitJob(status: "DRAFT" | "PENDING_APPROVAL") {
    setError("");
    if (!title || !location || !description) {
      setError("Job title, location, and description are required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          specialty,
          jobType,
          experienceRequired,
          applicationDeadline: applicationDeadline || null,
          location,
          salaryMin: salaryMin ? Number(salaryMin) : null,
          salaryMax: salaryMax ? Number(salaryMax) : null,
          qualification,
          description,
          requirements,
          isFeatured,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save job posting.");
        setSubmitting(false);
        return;
      }
      router.push("/dashboard/employer/jobs");
    } catch {
      setError("Network error while saving job.");
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell
      role="EMPLOYER"
      userName={user?.fullName || "Employer"}
      userEmail={user?.email || ""}
      subtitle="Post a Healthcare Job"
    >
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#103C2E] flex items-center gap-2">
            <PlusCircle className="h-6 w-6 text-[#2865A5]" />
            Create Healthcare Job Posting
          </h1>
          <p className="text-sm text-[#77827C]">
            Save as a draft or submit for Admin approval. Approved jobs go live
            publicly.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 sm:p-8 shadow-xs space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Job Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Staff Nurse / Consultant Cardiologist"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none focus:border-[#2865A5]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Specialty *</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Job Type *</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              >
                {JOB_TYPES.map((jt) => (
                  <option key={jt.value} value={jt.value}>
                    {jt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Experience Required
              </label>
              <input
                type="text"
                value={experienceRequired}
                onChange={(e) => setExperienceRequired(e.target.value)}
                placeholder="e.g. 2-5 Years"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Location *</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru, Karnataka"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Application Deadline
              </label>
              <input
                type="date"
                value={applicationDeadline}
                onChange={(e) => setApplicationDeadline(e.target.value)}
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Salary Minimum (₹/month)
              </label>
              <input
                type="number"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
                placeholder="35000"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Salary Maximum (₹/month)
              </label>
              <input
                type="number"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
                placeholder="55000"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Required Qualification
            </label>
            <input
              type="text"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              placeholder="e.g. B.Sc Nursing / MBBS, MD with State Council Registration"
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] px-4 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Job Description *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe clinical responsibilities, department, and shift details..."
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Additional Clinical Requirements
            </label>
            <textarea
              rows={2}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="ACLS/BLS, registration documents, etc."
              className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6] p-3.5 text-sm outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#24352D]">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Request Featured Job placement (Enterprise plan)
          </label>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitJob("DRAFT")}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E1E9E4] bg-white px-5 py-2.5 text-xs font-bold text-[#24352D] hover:bg-[#F5F8F6]"
            >
              <Save className="h-4 w-4" />
              Save Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => submitJob("PENDING_APPROVAL")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2865A5] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1e4f82]"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Submitting..." : "Submit for Admin Approval"}
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

