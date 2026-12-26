"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Check, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatusBadge, TableSkeleton } from "@/components/ui-primitives";

export default function ManagerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<BookingItem | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  async function loadBookings() {
    setLoading(true);
    try {
      const res = await apiRequest<BookingItem[]>("/api/bookings/manager?scope=requests", {
        auth: true,
      });
      setBookings(res.data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load booking requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBookings();
  }, []);

  async function handleRespond(bookingId: string, action: "accept" | "reject") {
    setProcessingId(bookingId);
    try {
      const res = await apiRequest(`/api/bookings/${bookingId}/respond`, {
        method: "PATCH",
        auth: true,
        body: {
          action,
          ...(action === "reject" ? { rejectionReason: "Unavailable on selected date" } : {}),
        },
      });
      toast.success(res.message);
      setSelected(null);
      await loadBookings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">Booking Requests</h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Review incoming customer requests. Fixed package pricing cannot be altered or negotiated.
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="No pending booking requests"
          description="Incoming customer booking requests will appear here for your approval."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase tracking-wider text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Event & Date</th>
                <th className="px-5 py-3.5">Guests</th>
                <th className="px-5 py-3.5">Fixed Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#14332A]">{b.customerId?.name}</p>
                    <p className="text-xs text-[#5B6762]">{b.customerId?.email}</p>
                  </td>
                  <td className="px-5 py-4 font-medium text-[#14332A]">
                    {b.packageSnapshot.name}
                  </td>
                  <td className="px-5 py-4 text-[#5B6762]">
                    <p className="font-medium text-[#14332A]">{b.eventType}</p>
                    <p className="text-xs">{formatDate(b.eventDate)}</p>
                  </td>
                  <td className="px-5 py-4 text-[#5B6762]">{b.guestCount}</td>
                  <td className="px-5 py-4 font-semibold text-[#14332A]">
                    {formatBDT(b.totalAmount)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => setSelected(b)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E1D8] px-2.5 py-1.5 text-xs font-semibold text-[#14332A] hover:bg-[#EDF2EE] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                    {b.status === "Pending" ? (
                      <>
                        <button
                          type="button"
                          disabled={processingId === b._id}
                          onClick={() => void handleRespond(b._id, "accept")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={processingId === b._id}
                          onClick={() => void handleRespond(b._id, "reject")}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E5E1D8] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-[#C26D3A]">{selected.bookingCode}</p>
                <h2 className="font-display text-2xl font-bold text-[#14332A]">
                  {selected.packageSnapshot.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-[#5B6762] hover:bg-[#EDF2EE] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#FAF8F4] p-4 text-sm">
              <div>
                <p className="text-xs text-[#5B6762]">Customer</p>
                <p className="font-semibold text-[#14332A]">{selected.customerId?.name}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6762]">Event Date</p>
                <p className="font-semibold text-[#14332A]">{formatDate(selected.eventDate)}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6762]">Guests</p>
                <p className="font-semibold text-[#14332A]">{selected.guestCount}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6762]">Fixed Total</p>
                <p className="font-semibold text-[#14332A]">
                  {formatBDT(selected.totalAmount)} ({formatBDT(selected.pricePerPerson)}/guest)
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-[#5B6762]">Venue</p>
                <p className="font-semibold text-[#14332A]">{selected.eventLocation}</p>
              </div>
            </div>
            {selected.specialRequirements ? (
              <p className="text-sm text-[#424D48]">
                <strong className="text-[#14332A]">Special Notes:</strong>{" "}
                {selected.specialRequirements}
              </p>
            ) : null}
            <div>
              <p className="mb-2 text-xs font-bold uppercase text-[#C26D3A]">
                Included Menu ({selected.packageSnapshot.menuItems.length})
              </p>
              <div className="space-y-1.5">
                {selected.packageSnapshot.menuItems.map((m, i) => (
                  <p key={i} className="text-xs text-[#424D48]">
                    • <strong>{m.name}</strong> ({m.foodCategory}) — {m.description}
                  </p>
                ))}
              </div>
            </div>
            {selected.status === "Pending" ? (
              <div className="flex justify-end gap-2 border-t border-[#E5E1D8] pt-4">
                <button
                  type="button"
                  onClick={() => void handleRespond(selected._id, "reject")}
                  className="btn-outline !border-rose-200 !text-rose-600"
                >
                  Reject Request
                </button>
                <button
                  type="button"
                  onClick={() => void handleRespond(selected._id, "accept")}
                  className="btn-primary"
                >
                  Accept & Confirm Booking
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
