import type { ReactNode } from "react";
import { cn, getStatusClasses } from "@/lib/utils";

export function StatusBadge({ status, label }: { status?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        getStatusClasses(status),
      )}
    >
      {label ?? status ?? "Unknown"}
    </span>
  );
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = "default",
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  tone?: "default" | "forest" | "saffron" | "emerald";
}) {
  const iconTone = {
    default: "bg-[#EDF2EE] text-[#14332A]",
    forest: "bg-[#14332A] text-[#FAF8F4]",
    saffron: "bg-[#F9EDE5] text-[#C26D3A]",
    emerald: "bg-emerald-50 text-emerald-700",
  }[tone];

  return (
    <div className="rounded-2xl border border-[#E5E1D8] bg-white p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6762]">{title}</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#14332A] md:text-3xl">
            {value}
          </p>
          {subtitle ? <p className="mt-1 text-xs text-[#5B6762]">{subtitle}</p> : null}
        </div>
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", iconTone)}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D5CFC2] bg-white px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF2EE] text-[#14332A]">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-xl font-semibold text-[#14332A]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#5B6762]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function PackageCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white animate-pulse">
      <div className="aspect-[4/3] w-full bg-[#ECE7DD]" />
      <div className="flex flex-1 flex-col p-5 space-y-3">
        <div className="h-4 w-24 rounded-full bg-[#ECE7DD]" />
        <div className="h-6 w-3/4 rounded-lg bg-[#ECE7DD]" />
        <div className="h-4 w-full rounded bg-[#ECE7DD]" />
        <div className="h-4 w-2/3 rounded bg-[#ECE7DD]" />
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#F0ECE2]">
          <div className="h-6 w-28 rounded bg-[#ECE7DD]" />
          <div className="h-9 w-28 rounded-xl bg-[#ECE7DD]" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-[#E5E1D8] bg-white p-5 space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 w-full rounded-xl bg-[#F0ECE3]" />
      ))}
    </div>
  );
}

export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#EDF2EE] border-t-[#14332A]" />
      <p className="text-sm font-medium text-[#5B6762]">{label}</p>
    </div>
  );
}
