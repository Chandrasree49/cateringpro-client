"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { uploadImageToImgBB } from "@/lib/utils";
import { PageLoader } from "@/components/ui-primitives";

export default function CustomerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    image: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    void apiRequest<UserProfile>("/api/users/me", { auth: true })
      .then((res) => {
        setForm({
          name: res.data.name ?? "",
          email: res.data.email ?? "",
          image: res.data.image ?? "",
          phone: res.data.phone ?? "",
          address: res.data.address ?? "",
        });
      })
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: {
          name: form.name,
          image: form.image,
          phone: form.phone,
          address: form.address,
        },
      });
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading your profile..." />;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">Profile Management</h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Keep your name, avatar, and contact information up to date for catering deliveries.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E5E1D8] bg-white p-6 space-y-5"
      >
        <div className="flex items-center gap-4">
          {form.image ? (
            <img
              src={form.image}
              alt={form.name}
              className="h-16 w-16 rounded-2xl border border-[#E5E1D8] object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#14332A] text-xl font-bold text-white">
              {(form.name?.[0] ?? "U").toUpperCase()}
            </span>
          )}
          <label className="btn-outline !py-2 !text-xs cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Change Photo"}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
              Email (Read-only)
            </label>
            <input type="email" disabled value={form.email} className="input-field !bg-[#F4F1EA]" />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
            Phone Number
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            placeholder="+880 1XXX-XXXXXX"
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
            Default Address
          </label>
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            placeholder="Street, area, city..."
            className="input-field"
          />
        </div>

        <button type="submit" disabled={saving || uploading} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
