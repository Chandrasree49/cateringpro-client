import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "dark" | "light";
  className?: string;
}

export function Logo({ variant = "dark", className }: LogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 group focus:outline-none", className)}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
          isLight ? "bg-[#C26D3A] text-white" : "bg-[#14332A] text-[#FAF8F4]",
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* Stylized cloche / serving dome mark */}
          <path d="M4 17h16" />
          <path d="M6 17a6 6 0 0 1 12 0" />
          <path d="M12 8V6" />
          <circle cx="12" cy="5" r="1" fill="currentColor" stroke="none" />
          <path d="M3 20h18" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-xl font-bold tracking-tight",
            isLight ? "text-white" : "text-[#14332A]",
          )}
        >
          Cater<span className="text-[#C26D3A]">Pro</span>
        </span>
        <span
          className={cn(
            "text-[9px] font-semibold uppercase tracking-[0.22em]",
            isLight ? "text-stone-300" : "text-[#5B6762]",
          )}
        >
          Culinary Atelier
        </span>
      </span>
    </Link>
  );
}
