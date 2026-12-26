"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Save, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { uploadImageToImgBB } from "@/lib/utils";
import { PageLoader } from "@/components/ui-primitives";

export default function ManagerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
    businessName: "",
    businessDescription: "",
    businessPhone: "",
    businessAddress: "",
    businessImage: "",
  });

  useEffect(() => {
    void apiRequest<UserProfile>("/api/users/me", { auth: true })
      .then((res) => {
        const u = res.data;
        setForm({
          name: u.name ?? "",
          email: u.email ?? "",
          phone: u.phone ?? "",
          image: u.image ?? "",
          businessName: u.businessName ?? "",
          businessDescription: u.businessDescription ?? "",
          businessPhone: u.businessPhone ?? "",
          businessAddress: u.businessAddress ?? "",
          businessImage: u.businessImage ?? "",
        });
      })
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpload(field: "image" | "businessImage", e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageToImgBB(file);
      setForm((prev) => ({ ...prev, [field]: url }));
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { email: _ignore, ...payload } = form;
      const res = await apiRequest("/api/users/me", {
        method: "PATCH",
        auth: true,
        body: payload,
      });
      toast.success(res.message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading business profile..." />;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">
          Business & Manager Profile
        </h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          This information appears on your catering package detail pages for customers.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E5E1D8] bg-white p-6 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
              Manager Name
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
            <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
              Personal Email
            </label>
            <input type="email" disabled value={form.email} className="input-field !bg-[#F4F1EA]" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
              Business Name
            </label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
              placeholder="e.g. Royal Feast Atelier"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
              Business Contact Phone
            </label>
            <input
              type="text"
              value={form.businessPhone}
              onChange={(e) => setForm((p) => ({ ...p, businessPhone: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
            Business Description
          </label>
          <textarea
            rows={3}
            value={form.businessDescription}
            onChange={(e) => setForm((p) => ({ ...p, businessDescription: e.target.value }))}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#14332A]">
            Kitchen / Office Address
          </label>
          <input
            type="text"
            value={form.businessAddress}
            onChange={(e) => setForm((p) => ({ ...p, businessAddress: e.target.value }))}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase text-[#14332A]">
              Personal Avatar
            </label>
            <div className="flex items-center gap-3">
              {form.image ? (
                <img src={form.image} alt="Avatar" className="h-12 w-12 rounded-xl object-cover" />
              ) : null}
              <label className="btn-outline !py-2 !text-xs cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Upload Avatar
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUpload("image", e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase text-[#14332A]">
              Business Banner / Logo
            </label>
            <div className="flex items-center gap-3">
              {form.businessImage ? (
                <img
                  src={form.businessImage}
                  alt="Business"
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : null}
              <label className="btn-outline !py-2 !text-xs cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Upload Business Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleUpload("businessImage", e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
