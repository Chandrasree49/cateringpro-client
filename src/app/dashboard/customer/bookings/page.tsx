"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Receipt } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem, TransactionItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatusBadge, TableSkeleton } from "@/components/ui-primitives";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function CustomerBookingsPage() {
  const [tab, setTab] = useState<"bookings" | "payments">("bookings");
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [payments, setPayments] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [bRes, pRes] = await Promise.all([
        apiRequest<BookingItem[]>("/api/bookings/mine", { auth: true }),
        apiRequest<TransactionItem[]>("/api/payments/customer/mine", { auth: true }),
      ]);
      setBookings(bRes.data ?? []);
      setPayments(pRes.data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/bookings/${cancelTarget._id}/cancel`, {
        method: "PATCH",
        auth: true,
      });
      toast.success("Booking request cancelled");
      setCancelTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel booking");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">My Bookings & Payments</h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Manage your event requests, settle completed bookings, and view transaction history.
        </p>
      </div>

      <div className="inline-flex rounded-xl border border-[#E5E1D8] bg-white p-1">
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
            tab === "bookings"
              ? "bg-[#14332A] text-white"
              : "text-[#5B6762] hover:text-[#14332A]"
          }`}
        >
          Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("payments")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
            tab === "payments"
              ? "bg-[#14332A] text-white"
              : "text-[#5B6762] hover:text-[#14332A]"
          }`}
        >
          Payment History ({payments.length})
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : tab === "bookings" ? (
        bookings.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No bookings yet"
            description="Submit a booking request for any catering package to see it tracked here."
            action={
              <Link href="/packages" className="btn-primary">
                Browse Packages
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase tracking-wider text-[#5B6762]">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Event Date</th>
                  <th className="px-5 py-3.5">Guests</th>
                  <th className="px-5 py-3.5">Total Amount</th>
                  <th className="px-5 py-3.5">Booking Status</th>
                  <th className="px-5 py-3.5">Payment Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE2]">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-[#FAF8F4]/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#14332A]">{b.packageSnapshot.name}</p>
                      <p className="text-xs text-[#5B6762]">{b.bookingCode}</p>
                    </td>
                    <td className="px-5 py-4 text-[#5B6762]">{formatDate(b.eventDate)}</td>
                    <td className="px-5 py-4 text-[#5B6762]">{b.guestCount}</td>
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
                    <td className="px-5 py-4 text-right space-x-3 whitespace-nowrap">
                      {b.status === "Pending" ? (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      ) : null}
                      <Link
                        href={`/dashboard/customer/bookings/${b._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C26D3A] hover:underline"
                      >
                        {b.status === "Completed" && b.paymentStatus !== "Paid"
                          ? "Pay Now"
                          : "Details"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : payments.length === 0 ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No payment transactions yet"
          description="Once an event is marked Completed and you pay via Stripe, receipts will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase tracking-wider text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Transaction ID</th>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {payments.map((tx) => {
                const bookingObj =
                  typeof tx.bookingId === "object" && tx.bookingId !== null ? tx.bookingId : null;
                return (
                  <tr key={tx._id} className="hover:bg-[#FAF8F4]/60">
                    <td className="px-5 py-4 font-mono text-xs text-[#14332A]">
                      {tx.transactionId}
                    </td>
                    <td className="px-5 py-4 font-medium text-[#14332A]">
                      {bookingObj?.packageSnapshot?.name ?? "Catering Booking"}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#14332A]">
                      {formatBDT(tx.amount)}
                    </td>
                    <td className="px-5 py-4 text-[#5B6762]">{tx.paymentMethod}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-5 py-4 text-[#5B6762]">
                      {formatDate(tx.paidAt || tx.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking Request?"
        description={`Are you sure you want to cancel your pending request for "${cancelTarget?.packageSnapshot.name}"?`}
        confirmLabel="Yes, Cancel Request"
        loading={cancelling}
        onConfirm={() => void handleConfirmCancel()}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
