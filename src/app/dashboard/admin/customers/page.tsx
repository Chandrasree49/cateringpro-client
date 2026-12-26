"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { UserProfile, UserRole } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { EmptyState, TableSkeleton } from "@/components/ui-primitives";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadCustomers(q: string) {
    setLoading(true);
    try {
      const qs = q.trim() ? `?search=${encodeURIComponent(q.trim())}&limit=50` : "?limit=50";
      const res = await apiRequest<UserProfile[]>(`/api/users/admin/customers${qs}`, {
        auth: true,
      });
      setCustomers(res.data ?? []);
    } catch {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => void loadCustomers(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  async function handleRoleChange(userId: string, role: UserRole) {
    try {
      const res = await apiRequest(`/api/users/admin/${userId}/role`, {
        method: "PATCH",
        auth: true,
        body: { role },
      });
      toast.success(res.message);
      await loadCustomers(search);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update role");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">Manage Customers</h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Search registered customers by name or email and promote accounts to Manager or Admin.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6762]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name or email..."
          className="input-field !pl-9"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No customers found"
          description="Try another search query or check back once users register."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#14332A]">{c.name}</p>
                    <p className="text-xs text-[#5B6762]">{c.email}</p>
                  </td>
                  <td className="px-5 py-4 text-[#5B6762]">{c.phone || "—"}</td>
                  <td className="px-5 py-4 text-[#5B6762]">{formatDate(c.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <select
                      value={c.role}
                      onChange={(e) => void handleRoleChange(c._id, e.target.value as UserRole)}
                      className="input-field !w-36 !py-1.5 !text-xs"
                    >
                      <option value="customer">Customer</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
