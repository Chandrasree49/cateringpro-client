import Link from "next/link";
import { ArrowLeft, UtensilsCrossed } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDF2EE] text-[#14332A]">
        <UtensilsCrossed className="h-8 w-8" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-[#C26D3A]">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#14332A]">Page Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-[#5B6762]">
        We couldn&apos;t find the table or page you&apos;re looking for. It may have moved or been
        removed.
      </p>
      <Link href="/" className="btn-primary mt-6">
        <ArrowLeft className="h-4 w-4" />
        Return to Homepage
      </Link>
    </div>
  );
}
