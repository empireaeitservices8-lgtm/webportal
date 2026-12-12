import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = "", ...props }: InputProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[#24352D]">
          {label}
        </label>
      )}
      <input
        {...props}
        className={`w-full rounded-xl border border-[#E1E9E4] bg-[#F5F8F6]/60 px-3.5 py-2.5 text-sm text-[#24352D] outline-none transition focus:border-[#198754] focus:bg-white ${className}`}
      />
      {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}
    </div>
  );
}

