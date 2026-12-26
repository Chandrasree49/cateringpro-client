"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Package, Search, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { PackageItem } from "@/lib/types";
import { formatBDT } from "@/lib/utils";
import { EmptyState, TableSkeleton } from "@/components/ui-primitives";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<PackageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadPackages(q = "") {
    setLoading(true);
    try {
      const qs = q.trim() ? `?search=${encodeURIComponent(q.trim())}` : "";
      const res = await apiRequest<PackageItem[]>(`/api/packages/admin/all${qs}`, { auth: true });
      setPackages(res.data ?? []);
    } catch {
      toast.error("Failed to load packages");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => void loadPackages(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  async function toggleFlag(pkg: PackageItem, field: "isVisible" | "isFeatured") {
    try {
      await apiRequest(`/api/packages/${pkg._id}`, {
        method: "PATCH",
        auth: true,
        body: { [field]: !pkg[field] },
      });
      toast.success("Package updated");
      await loadPackages(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest(`/api/packages/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success(res.message);
      setDeleteTarget(null);
      await loadPackages(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">
          Manage All Catering Packages
        </h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Control package visibility, homepage featured status, or remove misleading packages.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6762]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search packages..."
          className="input-field !pl-9"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No packages found"
          description="No catering packages match your current filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Partner</th>
                <th className="px-5 py-3.5">Price / Guest</th>
                <th className="px-5 py-3.5">Featured</th>
                <th className="px-5 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {packages.map((pkg) => (
                <tr key={pkg._id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-5 py-4">
                    <Link
                      href={`/packages/${pkg._id}`}
                      className="font-semibold text-[#14332A] hover:text-[#C26D3A]"
                    >
                      {pkg.name}
                    </Link>
                    <p className="text-xs text-[#5B6762]">
                      {typeof pkg.categoryId === "object" ? pkg.categoryId.name : "Category"} •{" "}
                      {pkg.menuItems.length} items
                    </p>
                  </td>
                  <td className="px-5 py-4 text-[#5B6762]">
                    {pkg.managerId?.businessName || pkg.managerId?.name}
                  </td>
                  <td className="px-5 py-4 font-semibold text-[#14332A]">
                    {formatBDT(pkg.pricePerPerson)}
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => void toggleFlag(pkg, "isFeatured")}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        pkg.isFeatured
                          ? "bg-[#F9EDE5] text-[#C26D3A]"
                          : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${pkg.isFeatured ? "fill-[#C26D3A]" : ""}`} />
                      {pkg.isFeatured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => void toggleFlag(pkg, "isVisible")}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        pkg.isVisible
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {pkg.isVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      {pkg.isVisible ? "Visible" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(pkg)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Catering Package?"
        description={`Remove "${deleteTarget?.name}" from the platform? Packages linked to historical bookings will be safely archived.`}
        confirmLabel="Remove Package"
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
