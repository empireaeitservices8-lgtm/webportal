export const SPECIALTIES = [
  "Doctors",
  "Nursing",
  "Allied Health",
  "Pharmacy",
  "Laboratory",
  "Administration",
] as const;

export const PROFESSIONAL_CATEGORIES = [
  "Doctors",
  "Nurses",
  "Technicians",
  "Pharmacists",
  "Allied Health Professionals",
  "Laboratory Professionals",
  "Administration",
  "Other",
] as const;

export const ORGANISATION_TYPES = [
  "Hospital",
  "Clinic",
  "Diagnostic Laboratory",
  "Healthcare Agency",
  "Medical Organisation",
] as const;

export const JOB_TYPES = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "LOCUM", label: "Locum" },
  { value: "CONTRACT", label: "Contract" },
] as const;

export const APPLICATION_STATUSES = [
  { value: "APPLIED", label: "Applied", color: "bg-slate-100 text-slate-700" },
  { value: "UNDER_REVIEW", label: "Under Review", color: "bg-blue-50 text-[#2865A5]" },
  { value: "SHORTLISTED", label: "Shortlisted", color: "bg-[#E8F4EE] text-[#126B46]" },
  { value: "INTERVIEW", label: "Interview", color: "bg-amber-50 text-amber-800" },
  { value: "REJECTED", label: "Rejected", color: "bg-red-50 text-red-700" },
  { value: "HIRED", label: "Hired", color: "bg-emerald-600 text-white" },
] as const;

export const VERIFICATION_BADGE = {
  PENDING: { label: "Pending", color: "bg-amber-50 text-amber-700 border-amber-200" },
  UNDER_REVIEW: { label: "Under Review", color: "bg-blue-50 text-[#2865A5] border-blue-200" },
  VERIFIED: { label: "Verified", color: "bg-[#E8F4EE] text-[#126B46] border-[#198754]/30" },
  REJECTED: { label: "Rejected", color: "bg-red-50 text-red-700 border-red-200" },
} as const;

export const NEWS_CATEGORIES = [
  { value: "POLICY", label: "Policy" },
  { value: "RESEARCH", label: "Research" },
  { value: "HOSPITAL_NEWS", label: "Hospital News" },
  { value: "CAREER_TIPS", label: "Career Tips" },
] as const;

export const EVENT_CATEGORIES = [
  { value: "HEALTH_FAIR", label: "Health Fairs" },
  { value: "JOB_FAIR", label: "Job Fairs" },
  { value: "SHORT_COURSE", label: "Short Courses" },
  { value: "WEBINAR", label: "Webinars" },
] as const;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatJobType(jobType: string): string {
  const found = JOB_TYPES.find((j) => j.value === jobType);
  return found ? found.label : jobType;
}

export function formatNewsCategory(cat: string): string {
  const found = NEWS_CATEGORIES.find((c) => c.value === cat);
  return found ? found.label : cat;
}

export function formatEventCategory(cat: string): string {
  const found = EVENT_CATEGORIES.find((c) => c.value === cat);
  return found ? found.label : cat;
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

