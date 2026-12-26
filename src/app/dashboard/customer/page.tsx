"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { BookingItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatCard, StatusBadge, TableSkeleton } from "@/components/ui-primitives";

interface CustomerAnalytics {
  stats: {
    totalBookings: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    totalAmountPaid: number;
  };
  recentBookings: BookingItem[];
}

export default function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<CustomerAnalytics>("/api/analytics/customer", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14332A]">Customer Overview</h1>
          <p className="mt-1 text-sm text-[#5B6762]">
            Track your catering requests, active event milestones, and verified payments.
          </p>
        </div>
        <Link href="/dashboard/customer/packages" className="btn-accent">
          <Sparkles className="h-4 w-4" />
          Book New Catering
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Bookings"
          value={stats?.totalBookings ?? 0}
          icon={<CalendarCheck className="h-5 w-5" />}
          tone="forest"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pendingRequests ?? 0}
          icon={<Clock className="h-5 w-5" />}
          tone="saffron"
        />
        <StatCard
          title="Confirmed"
          value={stats?.confirmedBookings ?? 0}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          title="Completed Events"
          value={stats?.completedEvents ?? 0}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          title="Total Paid"
          value={formatBDT(stats?.totalAmountPaid ?? 0)}
          icon={<CreditCard className="h-5 w-5" />}
          tone="emerald"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#14332A]">Recent Bookings</h2>
          <Link
            href="/dashboard/customer/bookings"
            className="text-sm font-semibold text-[#C26D3A] hover:underline"
          >
            View All Bookings →
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={4} />
        ) : !data?.recentBookings.length ? (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No catering bookings yet"
            description="Browse verified packages, review complete menus, and submit your first event booking request."
            action={
              <Link href="/packages" className="btn-primary">
                Explore Catering Packages
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase tracking-wider text-[#5B6762]">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Event Date</th>
                  <th className="px-5 py-3.5">Guests</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE2]">
                {data.recentBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-[#FAF8F4]/60">
                    <td className="px-5 py-4 font-semibold text-[#14332A]">
                      {b.packageSnapshot.name}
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
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/dashboard/customer/bookings/${b._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C26D3A] hover:underline"
                      >
                        Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
