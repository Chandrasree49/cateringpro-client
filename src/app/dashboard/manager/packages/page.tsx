"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Upload, UtensilsCrossed, X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { CategoryItem, MenuItem, PackageItem } from "@/lib/types";
import { formatBDT, uploadImageToImgBB } from "@/lib/utils";
import { EmptyState, TableSkeleton } from "@/components/ui-primitives";
import { ConfirmDialog } from "@/components/confirm-dialog";

const FOOD_CATS: MenuItem["foodCategory"][] = [
  "Appetizer",
  "Main Course",
  "Side Dish",
  "Dessert",
  "Beverage",
];

function emptyMenuItem(): MenuItem {
  return { name: "", description: "", foodCategory: "Main Course", image: "" };
}

export default function ManagerPackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PackageItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingPkgImg, setUploadingPkgImg] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PackageItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form state (menu items embedded directly inside package!)
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [extraImages, setExtraImages] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState(500);
  const [minGuests, setMinGuests] = useState(30);
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([emptyMenuItem()]);

  async function loadCategories() {
    try {
      const cRes = await apiRequest<CategoryItem[]>("/api/categories");
      const list = cRes.data ?? [];
      setCategories(list);
      if (!categoryId && list[0]?._id) setCategoryId(list[0]._id);
      return list;
    } catch {
      return [] as CategoryItem[];
    }
  }

  async function loadAll() {
    setLoading(true);
    try {
      const [pResult, cResult] = await Promise.allSettled([
        apiRequest<PackageItem[]>("/api/packages/manager/mine", { auth: true }),
        apiRequest<CategoryItem[]>("/api/categories"),
      ]);

      if (cResult.status === "fulfilled") {
        const list = cResult.value.data ?? [];
        setCategories(list);
        if (!categoryId && list[0]?._id) setCategoryId(list[0]._id);
      }

      if (pResult.status === "fulfilled") {
        setPackages(pResult.value.data ?? []);
      } else {
        const err = pResult.reason;
        toast.error(err instanceof Error ? err.message : "Failed to load your packages");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  function openCreate() {
    setEditing(null);
    setName("");
    setDescription("");
    setCategoryId(categories[0]?._id ?? "");
    if (categories.length === 0) {
      void loadCategories().then((list) => {
        if (list[0]?._id) setCategoryId(list[0]._id);
      });
    }
    setImageUrl("");
    setExtraImages("");
    setPricePerPerson(500);
    setMinGuests(30);
    setAdditionalInfo("");
    setIsAvailable(true);
    setMenuItems([emptyMenuItem()]);
    setModalOpen(true);
  }

  function openEdit(pkg: PackageItem) {
    setEditing(pkg);
    setName(pkg.name);
    setDescription(pkg.description);
    setCategoryId(typeof pkg.categoryId === "object" ? pkg.categoryId._id : "");
    setImageUrl(pkg.images?.[0] ?? "");
    setExtraImages(pkg.images?.slice(1).join(", ") ?? "");
    setPricePerPerson(pkg.pricePerPerson);
    setMinGuests(pkg.minGuests);
    setAdditionalInfo(pkg.additionalInfo ?? "");
    setIsAvailable(pkg.isAvailable);
    setMenuItems(pkg.menuItems?.length ? pkg.menuItems.map((m) => ({ ...m })) : [emptyMenuItem()]);
    setModalOpen(true);
  }

  async function handlePkgImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPkgImg(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImageUrl(url);
      toast.success("Package image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingPkgImg(false);
    }
  }

  async function handleMenuImageUpload(idx: number, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageToImgBB(file);
      setMenuItems((prev) => prev.map((m, i) => (i === idx ? { ...m, image: url } : m)));
      toast.success("Menu item image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    }
  }

  function updateMenuItem(idx: number, patch: Partial<MenuItem>) {
    setMenuItems((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const images = [
      imageUrl.trim(),
      ...extraImages
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ].filter(Boolean);

    if (images.length === 0) {
      toast.error("Please upload or provide at least one package image URL");
      return;
    }

    const validMenu = menuItems.filter((m) => m.name.trim() && m.description.trim());
    if (validMenu.length === 0) {
      toast.error("Please add at least one menu item with name and description");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        categoryId,
        images,
        pricePerPerson: Number(pricePerPerson),
        minGuests: Number(minGuests),
        additionalInfo: additionalInfo.trim(),
        isAvailable,
        menuItems: validMenu.map((m) => ({
          name: m.name.trim(),
          description: m.description.trim(),
          foodCategory: m.foodCategory,
          image: m.image?.trim() || "",
        })),
      };

      if (editing) {
        await apiRequest(`/api/packages/${editing._id}`, {
          method: "PATCH",
          auth: true,
          body: payload,
        });
        toast.success("Package updated successfully!");
      } else {
        await apiRequest("/api/packages", {
          method: "POST",
          auth: true,
          body: payload,
        });
        toast.success("Package created successfully!");
      }

      setModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save package");
    } finally {
      setSaving(false);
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
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14332A]">
            Manage Catering Packages
          </h1>
          <p className="mt-1 text-sm text-[#5B6762]">
            Create, edit, or remove your packages with embedded menu items directly inside each
            package.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-accent">
          <Plus className="h-4 w-4" />
          Create Package
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="No packages published yet"
          description="Create your first fixed-price catering package complete with all included menu items."
          action={
            <button type="button" onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Create Your First Package
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white"
            >
              <div className="relative aspect-[4/3] w-full bg-[#ECE7DD]">
                <img
                  src={pkg.images?.[0]}
                  alt={pkg.name}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    pkg.isAvailable
                      ? "bg-emerald-600 text-white"
                      : "bg-stone-700 text-white"
                  }`}
                >
                  {pkg.isAvailable ? "Available" : "Paused"}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C26D3A]">
                  {typeof pkg.categoryId === "object" ? pkg.categoryId.name : "Category"}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#14332A]">{pkg.name}</h2>
                <p className="mt-1.5 text-xs text-[#5B6762] line-clamp-2">{pkg.description}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[#14332A]">
                  <span>{formatBDT(pkg.pricePerPerson)} / guest</span>
                  <span>• Min {pkg.minGuests}</span>
                  <span>• {pkg.menuItems.length} menu items</span>
                </div>
                <div className="mt-auto flex items-center gap-2 border-t border-[#F0ECE2] pt-4 mt-5">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="btn-outline flex-1 !py-2 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(pkg)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Package Modal with Embedded Menu Builder */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E5E1D8] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E1D8] bg-[#FAF8F4] px-6 py-4">
              <h2 className="font-display text-2xl font-bold text-[#14332A]">
                {editing ? "Edit Catering Package" : "Create Catering Package"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#5B6762] hover:bg-[#EDF2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
                    Package Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Grand Wedding Feast"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
                    Catering Category
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
                  Package Description
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
                    Price Per Person (BDT)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pricePerPerson}
                    onChange={(e) => setPricePerPerson(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
                    Min Guest Count
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={minGuests}
                    onChange={(e) => setMinGuests(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex w-full items-center gap-2 rounded-xl border border-[#D8D3C8] px-3 py-2.5 text-sm font-medium text-[#14332A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAvailable}
                      onChange={(e) => setIsAvailable(e.target.checked)}
                    />
                    Available for booking
                  </label>
                </div>
              </div>

              {/* Package Image */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase text-[#14332A]">
                  Primary Package Image
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or upload image"
                    className="input-field flex-1"
                  />
                  <label className="btn-outline shrink-0 cursor-pointer">
                    <Upload className="h-4 w-4" />
                    {uploadingPkgImg ? "Uploading..." : "Upload ImgBB"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePkgImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={extraImages}
                  onChange={(e) => setExtraImages(e.target.value)}
                  placeholder="Optional extra image URLs (comma-separated)"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
                  Additional Information (Optional)
                </label>
                <input
                  type="text"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Chafing dishes, uniformed staff, setup time..."
                  className="input-field"
                />
              </div>

              {/* Embedded Menu Items Builder */}
              <div className="rounded-2xl border border-[#DCE3DD] bg-[#FAF8F4] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#14332A]">
                      Included Menu Items ({menuItems.length})
                    </h3>
                    <p className="text-xs text-[#5B6762]">
                      Saved directly inside this package.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuItems((prev) => [...prev, emptyMenuItem()])}
                    className="btn-outline !py-1.5 !text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Item
                  </button>
                </div>

                {menuItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 rounded-xl border border-[#E5E1D8] bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#C26D3A]">
                        Dish #{idx + 1}
                      </span>
                      {menuItems.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setMenuItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={item.name}
                        onChange={(e) => updateMenuItem(idx, { name: e.target.value })}
                        placeholder="Item name (e.g. Kacchi Biryani)"
                        className="input-field"
                      />
                      <select
                        value={item.foodCategory}
                        onChange={(e) =>
                          updateMenuItem(idx, {
                            foodCategory: e.target.value as MenuItem["foodCategory"],
                          })
                        }
                        className="input-field"
                      >
                        {FOOD_CATS.map((fc) => (
                          <option key={fc} value={fc}>
                            {fc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      value={item.description}
                      onChange={(e) => updateMenuItem(idx, { description: e.target.value })}
                      placeholder="Short description of this dish..."
                      className="input-field"
                    />
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={item.image ?? ""}
                        onChange={(e) => updateMenuItem(idx, { image: e.target.value })}
                        placeholder="Optional image URL"
                        className="input-field flex-1"
                      />
                      <label className="btn-outline !py-2 !text-xs shrink-0 cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handleMenuImageUpload(idx, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E5E1D8] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPkgImg}
                  className="btn-accent"
                >
                  {saving ? "Saving..." : editing ? "Save Changes" : "Publish Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Catering Package?"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? If existing bookings reference this package, it will be safely archived so historical records remain intact.`}
        confirmLabel="Delete Package"
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
