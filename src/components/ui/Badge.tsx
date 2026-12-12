import React from "react";

interface BadgeProps {
  variant?: "green" | "blue" | "gold" | "red" | "neutral";
  children: React.ReactNode;
  className?: string;
}

const BADGE_VARIANTS = {
  green: "bg-[#E8F4EE] text-[#126B46] border-[#198754]/25",
  blue: "bg-blue-50 text-[#2865A5] border-blue-200",
  gold: "bg-amber-50 text-amber-800 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

