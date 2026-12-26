"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Briefcase, MapPin, Users } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem, BookingStatus } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatusBadge, TableSkeleton } from "@/components/ui-primitives";
import { BookingProgressTracker } from "@/components/booking-tracker";

const NEXT_STEP: Partial<Record<BookingStatus, "Preparation" | "In Progress" | "Completed">> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
};

export default function ManagerEventsPage() {
  const [events, setEvents] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function loadEvents() {
    setLoading(true);
    try {
      const res = await apiRequest<BookingItem[]>("/api/bookings/manager?scope=events", {
        auth: true,
      });
      setEvents(res.data ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents();
  }, []);

  async function advanceStatus(id: string, nextStatus: "Preparation" | "In Progress" | "Completed") {
    setUpdatingId(id);
    try {
      const res = await apiRequest(`/api/bookings/${id}/progress`, {
        method: "PATCH",
        auth: true,
        body: { status: nextStatus },
      });
      toast.success(res.message);
      await loadEvents();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">Confirmed Events</h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Progress events step-by-step: Confirmed → Preparation → In Progress → Completed. Payment
          unlocks automatically upon completion (managers cannot mark Paid manually).
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No confirmed events yet"
          description="Accept pending customer requests from Booking Requests to manage their preparation here."
        />
      ) : (
        <div className="space-y-5">
          {events.map((ev) => {
            const nextStep = NEXT_STEP[ev.status];
            return (
              <div
                key={ev._id}
                className="rounded-2xl border border-[#E5E1D8] bg-white p-6 space-y-4"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#C26D3A]">
                        {ev.bookingCode}
                      </span>
                      <StatusBadge status={ev.status} />
                      <StatusBadge
                        status={ev.paymentStatus}
                        label={
                          ev.status === "Completed" && ev.paymentStatus !== "Paid"
                            ? "Awaiting Payment"
                            : ev.paymentStatus
                        }
                      />
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-bold text-[#14332A]">
                      {ev.packageSnapshot.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#5B6762]">
                      Host: <strong className="text-[#14332A]">{ev.customerId?.name}</strong> (
                      {ev.customerId?.email}) &bull; {formatDate(ev.eventDate)}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#5B6762]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#C26D3A]" />
                        {ev.guestCount} guests
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#C26D3A]" />
                        {ev.eventLocation}
                      </span>
                      <span className="font-semibold text-[#14332A]">
                        Total: {formatBDT(ev.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {nextStep ? (
                    <button
                      type="button"
                      disabled={updatingId === ev._id}
                      onClick={() => void advanceStatus(ev._id, nextStep)}
                      className="btn-accent shrink-0"
                    >
                      {updatingId === ev._id ? "Updating..." : `Mark as ${nextStep}`}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>

                <div className="border-t border-[#F0ECE2] pt-4">
                  <BookingProgressTracker status={ev.status} paymentStatus={ev.paymentStatus} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
