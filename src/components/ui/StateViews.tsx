"use client";

import { AlertCircle, CheckCircle2, Loader2, X } from "lucide-react";

export function LoadingSpinner({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2.5 rounded-3xl border border-[#E1E9E4] bg-white p-10 text-center">
      <Loader2 className="h-6 w-6 animate-spin text-[#126B46]" />
      <p className="text-xs font-semibold text-[#77827C]">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-[#E1E9E4] bg-white p-10 text-center space-y-2.5">
      {icon && <div className="mx-auto flex justify-center text-[#77827C]/50">{icon}</div>}
      <h3 className="text-sm font-bold text-[#24352D]">{title}</h3>
      {description && <p className="text-xs text-[#77827C] max-w-md mx-auto">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function AlertBanner({
  variant = "error",
  message,
  onClose,
}: {
  variant?: "success" | "error" | "warning";
  message: string;
  onClose?: () => void;
}) {
  const styles =
    variant === "success"
      ? "border-[#198754]/30 bg-[#E8F4EE] text-[#126B46]"
      : variant === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-red-200 bg-red-50 text-red-700";

  return (
    <div
      className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 ${styles}`}
    >
      <div className="flex items-center gap-2">
        {variant === "success" ? (
          <CheckCircle2 className="h-4 w-4 shrink-0" />
        ) : (
          <AlertCircle className="h-4 w-4 shrink-0" />
        )}
        <span>{message}</span>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} className="shrink-0">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

