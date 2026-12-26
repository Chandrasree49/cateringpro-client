import Link from "next/link";
import { ArrowRight, Star, Users } from "lucide-react";
import type { PackageItem } from "@/lib/types";
import { formatBDT } from "@/lib/utils";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80";

export function PackageCard({ pkg }: { pkg: PackageItem }) {
  const categoryName =
    typeof pkg.categoryId === "object" && pkg.categoryId !== null
      ? pkg.categoryId.name
      : "Catering";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C26D3A]/40 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE7DD]">
        <img
          src={pkg.images?.[0] || FALLBACK_IMAGE}
          alt={pkg.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#14332A] shadow-sm backdrop-blur-xs">
            {categoryName}
          </span>
        </div>
        {pkg.ratingCount > 0 ? (
          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#14332A]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
            <Star className="h-3 w-3 fill-[#F0A45F] text-[#F0A45F]" />
            <span>{pkg.ratingAverage.toFixed(1)}</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-bold leading-snug text-[#14332A] line-clamp-1">
          {pkg.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#5B6762] line-clamp-2">
          {pkg.description}
        </p>

        <div className="mt-4 flex items-center gap-4 text-xs font-medium text-[#5B6762]">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EDF2EE] px-2.5 py-1 text-[#14332A]">
            <Users className="h-3.5 w-3.5" />
            Min {pkg.minGuests} guests
          </span>
          <span className="text-[#5B6762]">{pkg.menuItems?.length ?? 0} menu items</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[#F0ECE2] pt-4 mt-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6762]">
              Fixed Price
            </p>
            <p className="text-lg font-bold text-[#14332A]">
              {formatBDT(pkg.pricePerPerson)}
              <span className="text-xs font-normal text-[#5B6762]"> / guest</span>
            </p>
          </div>
          <Link
            href={`/packages/${pkg._id}`}
            className="btn-primary !px-4 !py-2 !text-xs shrink-0"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
