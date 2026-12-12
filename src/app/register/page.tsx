"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  UserPlus,
  Building2,
  Upload,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import {
  PROFESSIONAL_CATEGORIES,
  ORGANISATION_TYPES,
} from "@/lib/constants";
import { authService } from "@/services/authService";
import { extractApiError } from "@/lib/apiClient";
import { saveClientSession, getDashboardPathForRole } from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const initialRole =
    searchParams.get("role") === "EMPLOYER" ? "EMPLOYER" : "JOB_SEEKER";

  const [role, setRole] = useState<"JOB_SEEKER" | "EMPLOYER">(initialRole);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [professionalCategory, setProfessionalCategory] = useState<string>(
    PROFESSIONAL_CATEGORIES[0]
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [organisationName, setOrganisationName] = useState("");
  const [organisationType, setOrganisationType] = useState<string>(
    ORGANISATION_TYPES[0]
  );
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");
  const [orgDoc, setOrgDoc] = useState<File | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      let data;
      if (role === "JOB_SEEKER") {
        if (!acceptTerms) {
          setError("Please accept the Terms and Conditions.");
          setLoading(false);
          return;
        }
        data = await authService.registerJobSeeker({
          fullName,
          email,
          phone,
          password,
          professionalCategory,
          acceptTerms,
        });
      } else {
        const fd = new FormData();
        fd.append("role", "EMPLOYER");
        fd.append("organisationName", organisationName);
        fd.append("organisationType", organisationType);
        fd.append("contactPerson", contactPerson);
        fd.append("email", email);
        fd.append("phone", phone);
        fd.append("address", address);
        fd.append("password", password);
        if (orgDoc) {
          fd.append("document", orgDoc);
        }
        data = await authService.registerEmployer(fd);
      }

      saveClientSession(data.access_token || data.token, data.user.role);
      await refreshSession();
      router.push(data.redirectPath || getDashboardPathForRole(data.user.role));
      router.refresh();
    } catch (err) {
      setError(extractApiError(err, "Registration failed."));
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="rounded-3xl border border-[#E1E9E4] bg-white p-6 sm:p-10 shadow-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#103C2E]">
            Create Your D5 Connect Account
          </h1>
          <p className="mt-1.5 text-sm text-[#77827C]">
            Join India&apos;s trusted healthcare recruitment &amp; professional network
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-7 p-1.5 rounded-2xl bg-[#F5F8F6] border border-[#E1E9E4]">
          <button
            type="button"
            onClick={() => {
              setRole("JOB_SEEKER");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
              role === "JOB_SEEKER"
                ? "bg-[#126B46] text-white shadow-sm"
                : "text-[#24352D] hover:bg-white"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Register as Job Seeker
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("EMPLOYER");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
              role === "EMPLOYER"
                ? "bg-[#2865A5] text-white shadow-sm"
                : "text-[#24352D] hover:bg-white"
            }`}
          >
            <Building2 className="h-4 w-4" />
            Register as Employer
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {role === "JOB_SEEKER" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dr. Ananya Sharma"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Professional Category *
                  </label>
                  <select
                    value={professionalCategory}
                    onChange={(e) => setProfessionalCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
                  >
                    {PROFESSIONAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="doctor@example.com"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Organisation Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={organisationName}
                    onChange={(e) => setOrganisationName(e.target.value)}
                    placeholder="City Multispecialty Hospital"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#2865A5] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Organisation Type *
                  </label>
                  <select
                    value={organisationType}
                    onChange={(e) => setOrganisationType(e.target.value)}
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#2865A5] focus:bg-white"
                  >
                    {ORGANISATION_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Suresh Menon (HR Director)"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#2865A5] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Organisation Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hr@hospital.com"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#2865A5] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 80 4112 8800"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#2865A5] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                    Organisation Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="142 Residency Road, Bengaluru"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#2865A5] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                  Organisation Verification Documents (PDF / Image)
                </label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#2865A5]/40 bg-blue-50/40 px-4 py-3 cursor-pointer hover:bg-blue-50 transition">
                  <div className="flex items-center gap-2.5 text-xs text-[#24352D]">
                    <Upload className="h-4 w-4 text-[#2865A5]" />
                    <span className="font-medium">
                      {orgDoc
                        ? orgDoc.name
                        : "Upload Clinical Establishment / Registration Certificate"}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-[#2865A5]">
                    Browse
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    onChange={(e) => setOrgDoc(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/50 px-4 py-2.5 text-sm outline-none focus:border-[#198754] focus:bg-white"
              />
            </div>
          </div>

          {role === "JOB_SEEKER" && (
            <label className="flex items-start gap-2.5 text-xs text-[#77827C] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 rounded border-[#E1E9E4] text-[#126B46] focus:ring-[#126B46]"
              />
              <span>
                I accept the D5 Connect Terms &amp; Conditions and confirm my
                healthcare credentials submitted for verification are authentic.
              </span>
            </label>
          )}

          {role === "EMPLOYER" && (
            <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-xs text-[#2865A5]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Employer accounts undergo Admin verification before posting public
                healthcare jobs.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-sm transition disabled:opacity-60 ${
              role === "EMPLOYER"
                ? "bg-[#2865A5] hover:bg-[#1f5186]"
                : "bg-[#126B46] hover:bg-[#103C2E]"
            }`}
          >
            {loading
              ? "Creating Account..."
              : role === "EMPLOYER"
              ? "Register Organisation"
              : "Register Job Seeker"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#77827C]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#126B46] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 px-4 py-10">
        <Suspense fallback={<div className="text-center text-sm text-[#77827C]">Loading...</div>}>
          <RegisterForm />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
