"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarCheck, CheckCircle2, Search } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatusBadge, TableSkeleton } from "@/components/ui-primitives";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      if (paymentStatus) qs.set("paymentStatus", paymentStatus);
      const res = await apiRequest<BookingItem[]>(`/api/bookings/admin/all?${qs.toString()}`, {
        auth: true,
      });
      setBookings(res.data ?? []);
    } catch {
      toast.error("Failed to load platform bookings");
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus]);

  useEffect(() => {
    const timer = setTimeout(() => void loadBookings(), 250);
    return () => clearTimeout(timer);
  }, [loadBookings]);

  async function resolveIssue(id: string) {
    try {
      await apiRequest(`/api/bookings/${id}/admin-update`, {
        method: "PATCH",
        auth: true,
        body: { issueResolved: true },
      });
      toast.success("Issue marked as resolved");
      await loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">Manage All Bookings</h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Monitor every booking across the platform, filter statuses, and resolve reported issues.
        </p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-[#E5E1D8] bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6762]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer or booking code..."
            className="input-field !pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="input-field"
        >
          <option value="">All Booking Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Preparation">Preparation</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="input-field"
        >
          <option value="">All Payment Statuses</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="No matching bookings"
          description="Try clearing your search or status filters."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Booking</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Manager</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5 text-right">Issue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#14332A]">{b.packageSnapshot.name}</p>
                    <p className="font-mono text-[11px] text-[#5B6762]">{b.bookingCode}</p>
                  </td>
                  <td className="px-5 py-4 text-[#14332A]">{b.customerId?.name}</td>
                  <td className="px-5 py-4 text-[#5B6762]">
                    {b.managerId?.businessName || b.managerId?.name}
                  </td>
                  <td className="px-5 py-4 text-[#5B6762]">{formatDate(b.eventDate)}</td>
                  <td className="px-5 py-4 font-semibold text-[#14332A]">
                    {formatBDT(b.totalAmount)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge
                      status={b.paymentStatus}
                      label={
                        b.status === "Completed" && b.paymentStatus !== "Paid"
                          ? "Awaiting Payment"
                          : b.paymentStatus
                      }
                    />
                  </td>
                  <td className="px-5 py-4 text-right">
                    {b.issueReport && !b.issueResolved ? (
                      <button
                        type="button"
                        onClick={() => void resolveIssue(b._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-200 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Resolve
                      </button>
                    ) : (
                      <span className="text-xs text-[#8C9691]">—</span>
                    )}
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
