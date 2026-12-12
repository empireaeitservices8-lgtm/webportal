import Link from "next/link";
import { ShieldCheck, Mail, Phone, MapPin } from "lucide-react";
import { Logo } from "./Logo";

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-[#E1E9E4] bg-[#103C2E] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo dark />
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              D5 Connect is a verified healthcare recruitment and professional
              networking platform connecting doctors, nurses, technicians, and
              allied health specialists with trusted hospitals and clinics.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#F2A900]">
              <ShieldCheck className="h-4 w-4" />
              100% Credential & Employer Verification
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-200 mb-4">
              For Job Seekers
            </h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link href="/jobs" className="hover:text-white transition">
                  Browse Healthcare Jobs
                </Link>
              </li>
              <li>
                <Link href="/professionals" className="hover:text-white transition">
                  Top-Rated Professionals
                </Link>
              </li>
              <li>
                <Link href="/plans" className="hover:text-white transition">
                  Job Seeker Plans
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition">
                  Job Fairs & CME Courses
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-white transition">
                  Healthcare News Feed
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-200 mb-4">
              For Employers
            </h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              <li>
                <Link href="/employers" className="hover:text-white transition">
                  Employer Solutions
                </Link>
              </li>
              <li>
                <Link href="/register?role=EMPLOYER" className="hover:text-white transition">
                  Register Organisation
                </Link>
              </li>
              <li>
                <Link href="/plans?tab=EMPLOYER" className="hover:text-white transition">
                  Employer Subscription Plans
                </Link>
              </li>
              <li>
                <Link href="/professionals" className="hover:text-white transition">
                  Search Verified Talent
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-200 mb-4">
              Support & Compliance
            </h4>
            <ul className="space-y-3 text-sm text-emerald-100/80">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#F2A900]" />
                <span>support@d5connect.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#F2A900]" />
                <span>+91 80 4500 9200</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#F2A900] mt-0.5 shrink-0" />
                <span>Bengaluru, Karnataka, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/70">
          <p>© {new Date().getFullYear()} D5 Connect Healthcare Portal. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/jobs" className="hover:text-white">
              Verified Jobs
            </Link>
            <Link href="/plans" className="hover:text-white">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-white">
              Portal Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

