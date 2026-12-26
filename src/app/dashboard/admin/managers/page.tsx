"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Briefcase, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/lib/types";
import { formatBDT } from "@/lib/utils";
import { EmptyState, StatusBadge, TableSkeleton } from "@/components/ui-primitives";

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadManagers() {
    setLoading(true);
    try {
      const res = await apiRequest<UserProfile[]>("/api/users/admin/managers?limit=50", {
        auth: true,
      });
      setManagers(res.data ?? []);
    } catch {
      toast.error("Failed to load catering managers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadManagers();
  }, []);

  async function handleAuthorize(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest("/api/users/admin/managers", {
        method: "POST",
        auth: true,
        body: { email, businessName, businessPhone },
      });
      toast.success(res.message);
      setModalOpen(false);
      setEmail("");
      setBusinessName("");
      setBusinessPhone("");
      await loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not authorize manager");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(m: UserProfile) {
    try {
      const res = await apiRequest(`/api/users/admin/${m._id}/status`, {
        method: "PATCH",
        auth: true,
        body: { isActive: !m.isActive },
      });
      toast.success(res.message);
      await loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Status update failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14332A]">
            Manage Catering Managers
          </h1>
          <p className="mt-1 text-sm text-[#5B6762]">
            Authorize registered accounts as Catering Managers and control account status.
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-accent">
          <Plus className="h-4 w-4" />
          Authorize Manager
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : managers.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No catering managers yet"
          description="Authorize an existing registered user by email to grant Catering Manager access."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Manager / Business</th>
                <th className="px-5 py-3.5">Packages</th>
                <th className="px-5 py-3.5">Bookings</th>
                <th className="px-5 py-3.5">Verified Revenue</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {managers.map((m) => (
                <tr key={m._id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#14332A]">{m.businessName || m.name}</p>
                    <p className="text-xs text-[#5B6762]">
                      {m.name} • {m.email}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-[#14332A]">{m.packageCount ?? 0}</td>
                  <td className="px-5 py-4 text-[#14332A]">{m.bookingCount ?? 0}</td>
                  <td className="px-5 py-4 font-semibold text-[#14332A]">
                    {formatBDT(m.totalRevenue ?? 0)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge
                      status={m.isActive ? "Completed" : "Rejected"}
                      label={m.isActive ? "Active" : "Deactivated"}
                    />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => void toggleActive(m)}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${
                        m.isActive ? "text-rose-600" : "text-emerald-700"
                      }`}
                    >
                      {m.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E1D8] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#14332A]">
                Authorize Catering Manager
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#5B6762] hover:bg-[#EDF2EE]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-[#5B6762]">
              The user must already have a registered CaterPro account. Promoting them grants
              Catering Manager dashboard access.
            </p>
            <form onSubmit={handleAuthorize} className="mt-4 space-y-3.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Registered user email"
                className="input-field"
              />
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Business name (optional)"
                className="input-field"
              />
              <input
                type="text"
                value={businessPhone}
                onChange={(e) => setBusinessPhone(e.target.value)}
                placeholder="Business phone (optional)"
                className="input-field"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Authorizing..." : "Grant Manager Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
