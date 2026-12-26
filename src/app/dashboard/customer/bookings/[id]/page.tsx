"use client";

import { Suspense, useEffect, useState, useCallback, type FormEvent } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Flag,
  MapPin,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { PageLoader, StatusBadge } from "@/components/ui-primitives";
import { BookingProgressTracker } from "@/components/booking-tracker";
import { ConfirmDialog } from "@/components/confirm-dialog";

function BookingDetailsContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewing, setReviewing] = useState(false);

  // Issue report state
  const [issueText, setIssueText] = useState("");
  const [reporting, setReporting] = useState(false);

  const loadBooking = useCallback(async () => {
    try {
      const res = await apiRequest<BookingItem>(`/api/bookings/${params.id}`, { auth: true });
      setBooking(res.data);
    } catch {
      setBooking(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  // Verify Stripe payment session automatically when redirected back from Stripe Checkout
  useEffect(() => {
    const paymentState = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (paymentState === "cancelled") {
      toast.info("Payment was cancelled. You can pay anytime since the event is completed.");
      router.replace(`/dashboard/customer/bookings/${params.id}`);
      return;
    }

    if (paymentState === "success" && sessionId && !verifying) {
      setVerifying(true);
      void apiRequest("/api/payments/verify-session", {
        method: "POST",
        auth: true,
        body: { sessionId, bookingId: params.id },
      })
        .then((res) => {
          toast.success(res.message);
          router.replace(`/dashboard/customer/bookings/${params.id}`);
          return loadBooking();
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : "Payment verification failed");
        })
        .finally(() => setVerifying(false));
    }
  }, [searchParams, params.id, router, loadBooking, verifying]);

  async function handlePayNow() {
    if (!booking) return;
    setPaying(true);
    try {
      const res = await apiRequest<{ url: string }>("/api/payments/create-checkout-session", {
        method: "POST",
        auth: true,
        body: { bookingId: booking._id },
      });
      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Could not start Stripe Checkout");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment could not be initiated");
    } finally {
      setPaying(false);
    }
  }

  async function handleCancel() {
    if (!booking) return;
    setCancelling(true);
    try {
      await apiRequest(`/api/bookings/${booking._id}/cancel`, { method: "PATCH", auth: true });
      toast.success("Booking cancelled");
      setCancelOpen(false);
      await loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setCancelling(false);
    }
  }

  async function handleReview(e: FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setReviewing(true);
    try {
      const res = await apiRequest("/api/reviews", {
        method: "POST",
        auth: true,
        body: { bookingId: booking._id, rating, comment },
      });
      toast.success(res.message);
      setComment("");
      await loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review");
    } finally {
      setReviewing(false);
    }
  }

  async function handleReportIssue(e: FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setReporting(true);
    try {
      const res = await apiRequest(`/api/bookings/${booking._id}/report-issue`, {
        method: "POST",
        auth: true,
        body: { issueReport: issueText },
      });
      toast.success(res.message);
      setIssueText("");
      await loadBooking();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not report issue");
    } finally {
      setReporting(false);
    }
  }

  if (loading || verifying) {
    return (
      <PageLoader label={verifying ? "Verifying payment with Stripe..." : "Loading booking..."} />
    );
  }

  if (!booking) {
    return (
      <div className="py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#14332A]">Booking Not Found</h1>
        <Link href="/dashboard/customer/bookings" className="btn-primary mt-5">
          Back to My Bookings
        </Link>
      </div>
    );
  }

  const canPay = booking.status === "Completed" && booking.paymentStatus !== "Paid";

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/customer/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B6762] hover:text-[#14332A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Bookings
      </Link>

      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E1D8] bg-white p-6 md:flex-row md:items-center">
        <div>
          <p className="font-mono text-xs font-semibold text-[#C26D3A]">{booking.bookingCode}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#14332A]">
            {booking.packageSnapshot.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge
              status={booking.paymentStatus}
              label={canPay ? "Awaiting Payment" : booking.paymentStatus}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {booking.status === "Pending" ? (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="btn-outline !border-rose-200 !text-rose-600 hover:!bg-rose-50"
            >
              Cancel Request
            </button>
          ) : null}
          {canPay ? (
            <button
              type="button"
              disabled={paying}
              onClick={handlePayNow}
              className="btn-accent !px-6 !py-3"
            >
              <CreditCard className="h-4 w-4" />
              {paying ? "Redirecting to Stripe..." : `Pay Full Amount (${formatBDT(booking.totalAmount)})`}
            </button>
          ) : null}
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-[#14332A]">Event Progress</h2>
        <BookingProgressTracker status={booking.status} paymentStatus={booking.paymentStatus} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#14332A]">Event Details</h2>
            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 text-[#C26D3A]" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#5B6762]">Event Date</p>
                  <p className="font-semibold text-[#14332A]">{formatDate(booking.eventDate)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 h-4 w-4 text-[#C26D3A]" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#5B6762]">Guests</p>
                  <p className="font-semibold text-[#14332A]">{booking.guestCount} guests</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 text-[#C26D3A]" />
                <div>
                  <p className="text-xs font-semibold uppercase text-[#5B6762]">Location</p>
                  <p className="font-semibold text-[#14332A]">{booking.eventLocation}</p>
                </div>
              </div>
            </div>
            {booking.specialRequirements ? (
              <div className="rounded-xl bg-[#FAF8F4] p-3.5 text-sm text-[#424D48]">
                <strong className="text-[#14332A]">Special Instructions:</strong>{" "}
                {booking.specialRequirements}
              </div>
            ) : null}
          </div>

          {/* Included Menu */}
          <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-[#14332A]">
              <UtensilsCrossed className="h-5 w-5 text-[#C26D3A]" />
              Included Menu Snapshot
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {booking.packageSnapshot.menuItems.map((item, i) => (
                <div key={i} className="rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C26D3A]">
                    {item.foodCategory}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#14332A]">{item.name}</p>
                  <p className="mt-1 text-xs text-[#5B6762]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Review Section */}
          {booking.status === "Completed" ? (
            <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
              <h2 className="font-display text-xl font-bold text-[#14332A]">
                {booking.review ? "Your Submitted Review" : "Rate Your Catering Experience"}
              </h2>
              {booking.review ? (
                <div className="mt-3 rounded-xl bg-[#FAF8F4] p-4">
                  <div className="flex gap-1 text-[#C26D3A]">
                    {Array.from({ length: booking.review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#C26D3A]" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-[#424D48]">{booking.review.comment}</p>
                </div>
              ) : (
                <form onSubmit={handleReview} className="mt-4 space-y-4">
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="cursor-pointer"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? "fill-[#C26D3A] text-[#C26D3A]"
                              : "text-[#D5CFC2]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how the food, presentation, and service went..."
                    className="input-field"
                  />
                  <button type="submit" disabled={reviewing} className="btn-primary">
                    {reviewing ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              )}
            </div>
          ) : null}
        </div>

        {/* Right Summary & Issue */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#14332A]">Payment Breakdown</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5B6762]">
                <span>Fixed Price / Guest</span>
                <span className="font-medium text-[#14332A]">
                  {formatBDT(booking.pricePerPerson)}
                </span>
              </div>
              <div className="flex justify-between text-[#5B6762]">
                <span>Number of Guests</span>
                <span className="font-medium text-[#14332A]">{booking.guestCount}</span>
              </div>
              <div className="flex justify-between border-t border-[#F0ECE2] pt-3 text-base font-bold text-[#14332A]">
                <span>Total Amount</span>
                <span>{formatBDT(booking.totalAmount)}</span>
              </div>
            </div>
            <p className="rounded-xl bg-[#EDF2EE] p-3 text-xs text-[#14332A]">
              {booking.paymentStatus === "Paid"
                ? `Paid in full on ${formatDate(booking.paidAt)}. Thank you!`
                : canPay
                  ? "Event completed! Click Pay Full Amount above to settle securely via Stripe."
                  : "No payment is required yet. Payment opens automatically once the Catering Manager marks the event as Completed."}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#14332A]">
              <Flag className="h-4 w-4 text-[#C26D3A]" />
              Report an Issue
            </h2>
            {booking.issueReport ? (
              <p className="mt-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                Reported: {booking.issueReport} (
                {booking.issueResolved ? "Resolved" : "Under Admin Review"})
              </p>
            ) : (
              <form onSubmit={handleReportIssue} className="mt-3 space-y-3">
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={issueText}
                  onChange={(e) => setIssueText(e.target.value)}
                  placeholder="Describe any issue for the CaterPro Admin team..."
                  className="input-field"
                />
                <button type="submit" disabled={reporting} className="btn-outline w-full">
                  {reporting ? "Submitting..." : "Submit Issue Report"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel Booking Request?"
        description="Are you sure you want to cancel this pending booking request?"
        confirmLabel="Cancel Request"
        loading={cancelling}
        onConfirm={() => void handleCancel()}
        onClose={() => setCancelOpen(false)}
      />
    </div>
  );
}

export default function CustomerBookingDetailsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <BookingDetailsContent />
    </Suspense>
  );
}
