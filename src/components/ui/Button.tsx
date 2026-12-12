import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "gold";
  size?: "sm" | "md" | "lg";
}

const VARIANT_CLASSES = {
  primary: "bg-[#126B46] text-white hover:bg-[#103C2E] shadow-xs",
  secondary: "bg-[#2865A5] text-white hover:bg-[#1e4f82] shadow-xs",
  outline:
    "border border-[#E1E9E4] bg-white text-[#24352D] hover:border-[#198754] hover:text-[#126B46]",
  danger: "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200",
  gold: "bg-[#F2A900] text-[#103C2E] hover:bg-amber-400 shadow-xs",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-xs rounded-xl",
  md: "px-4 py-2.5 text-xs sm:text-sm rounded-xl",
  lg: "px-6 py-3 text-sm rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 font-bold transition disabled:opacity-55 cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </button>
  );
}

