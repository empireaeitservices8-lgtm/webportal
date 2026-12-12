import Link from "next/link";

export function Logo({
  href = "/",
  dark = false,
}: {
  href?: string;
  dark?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group shrink-0">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#126B46] to-[#198754] shadow-sm transition-transform group-hover:scale-105">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 4V20M4 12H20"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="18.5" cy="5.5" r="2.5" fill="#F2A900" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            dark ? "text-white" : "text-[#103C2E]"
          }`}
        >
          D5 <span className="text-[#198754]">Connect</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide uppercase ${
            dark ? "text-emerald-200/80" : "text-[#77827C]"
          }`}
        >
          Healthcare Portal
        </span>
      </div>
    </Link>
  );
}

