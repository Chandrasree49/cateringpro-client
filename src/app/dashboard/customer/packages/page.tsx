"use client";

import { useEffect, useState } from "react";
import { Search, UtensilsCrossed } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { CategoryItem, PackageItem } from "@/lib/types";
import { PackageCard } from "@/components/package-card";
import { EmptyState, PackageCardSkeleton } from "@/components/ui-primitives";

export default function CustomerPackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<CategoryItem[]>("/api/categories")
      .then((res) => setCategories(res.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (category) qs.set("category", category);
      qs.set("limit", "12");
      void apiRequest<PackageItem[]>(`/api/packages?${qs.toString()}`)
        .then((res) => setPackages(res.data ?? []))
        .catch(() => setPackages([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, category]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">
          Explore Catering Packages
        </h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Select any package to review full included menus and submit your booking request.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#E5E1D8] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6762]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search catering packages..."
            className="input-field !pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-56"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <PackageCardSkeleton key={i} />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="No packages found"
          description="Try adjusting your search or category filter."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
