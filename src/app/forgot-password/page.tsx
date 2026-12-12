"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    message: string;
    resetUrl?: string;
  } | null>(null);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to process request");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8F6]">
      <PublicNavbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#E1E9E4] bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#103C2E]">
            Reset Your Password
          </h1>
          <p className="mt-1.5 text-sm text-[#77827C]">
            Enter your registered email address to generate a password reset link.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {result ? (
            <div className="mt-6 rounded-2xl border border-[#198754]/30 bg-[#E8F4EE] p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#126B46]">
                <CheckCircle2 className="h-5 w-5" />
                <span>{result.message}</span>
              </div>
              {result.resetUrl && (
                <Link
                  href={result.resetUrl}
                  className="inline-block rounded-xl bg-[#126B46] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#103C2E]"
                >
                  Continue to Password Reset →
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#77827C]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/60 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#198754] focus:bg-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#126B46] py-3 text-sm font-bold text-white hover:bg-[#103C2E] disabled:opacity-60"
              >
                {loading ? "Generating..." : "Send Reset Link"}
              </button>
            </form>
          )}

          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#126B46] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

