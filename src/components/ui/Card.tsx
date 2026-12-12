import React from "react";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-[#E1E9E4] bg-white p-6 shadow-xs ${className}`}
    >
      {children}
    </div>
  );
}

