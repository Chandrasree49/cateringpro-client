"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { FolderKanban, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { CategoryItem } from "@/lib/types";
import { uploadImageToImgBB } from "@/lib/utils";
import { EmptyState, TableSkeleton } from "@/components/ui-primitives";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await apiRequest<CategoryItem[]>("/api/categories/all", { auth: true });
      setCategories(res.data ?? []);
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function openCreate() {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
    setModalOpen(true);
  }

  function openEdit(c: CategoryItem) {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setImage(c.image);
    setIsActive(c.isActive);
    setModalOpen(true);
  }

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/api/categories/${editing._id}`, {
          method: "PATCH",
          auth: true,
          body: { name, description, image, isActive },
        });
        toast.success("Category updated");
      } else {
        await apiRequest("/api/categories", {
          method: "POST",
          auth: true,
          body: { name, description, image, isActive },
        });
        toast.success("Category created");
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/categories/${deleteTarget._id}`, { method: "DELETE", auth: true });
      toast.success("Category deleted");
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot delete category");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14332A]">
            Manage Catering Categories
          </h1>
          <p className="mt-1 text-sm text-[#5B6762]">
            Create, edit, and organize catering service categories across CaterPro.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-accent">
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-6 w-6" />}
          title="No categories yet"
          description="Create catering categories like Wedding Catering or Corporate Catering."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white"
            >
              <div className="aspect-[16/10] w-full bg-[#ECE7DD]">
                <img src={cat.image} alt={cat.name} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#14332A]">{cat.name}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      cat.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#5B6762] line-clamp-2">{cat.description}</p>
                <p className="mt-2 text-xs font-semibold text-[#C26D3A]">
                  {cat.packageCount ?? 0} linked package(s)
                </p>
                <div className="mt-auto flex gap-2 border-t border-[#F0ECE2] pt-4 mt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="btn-outline flex-1 !py-2 !text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#14332A]">
                {editing ? "Edit Category" : "Create Category"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#5B6762] hover:bg-[#EDF2EE]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Category name"
                className="input-field"
              />
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description..."
                className="input-field"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Image URL"
                  className="input-field flex-1"
                />
                <label className="btn-outline !py-2 !text-xs shrink-0 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "..." : "Upload"}
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <label className="flex items-center gap-2 text-sm text-[#14332A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active category
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving || uploading} className="btn-primary">
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={`Delete "${deleteTarget?.name}"? Categories with active packages cannot be deleted until reassigned.`}
        confirmLabel="Delete"
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
