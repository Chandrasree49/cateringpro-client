"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiRequest } from "@/lib/api";
import type { BookingItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { PageLoader, StatCard, StatusBadge } from "@/components/ui-primitives";

const PIE_COLORS = ["#14332A", "#C26D3A", "#3B82F6", "#6366F1", "#10B981", "#F43F5E", "#94A3B8"];

interface ManagerAnalytics {
  stats: {
    totalPackages: number;
    totalBookingRequests: number;
    pendingRequests: number;
    confirmedBookings: number;
    completedEvents: number;
    completedAwaitingPayment: number;
    totalRevenue: number;
    successfulTransactions: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; transactions: number }[];
  popularPackages: { _id: string; packageName: string; bookings: number; revenue: number }[];
  recentBookings: BookingItem[];
}

export default function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<ManagerAnalytics>("/api/analytics/manager", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading business analytics..." />;

  const s = data?.stats;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14332A]">Manager Overview</h1>
          <p className="mt-1 text-sm text-[#5B6762]">
            Live MongoDB analytics across your packages, requests, events, and verified revenue.
          </p>
        </div>
        <Link href="/dashboard/manager/packages" className="btn-primary">
          <Package className="h-4 w-4" />
          Manage Packages
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Catering Packages"
          value={s?.totalPackages ?? 0}
          icon={<Package className="h-5 w-5" />}
          tone="forest"
        />
        <StatCard
          title="Total Booking Requests"
          value={s?.totalBookingRequests ?? 0}
          subtitle={`${s?.pendingRequests ?? 0} pending review`}
          icon={<CalendarCheck className="h-5 w-5" />}
          tone="saffron"
        />
        <StatCard
          title="Confirmed / Active Events"
          value={s?.confirmedBookings ?? 0}
          icon={<Briefcase className="h-5 w-5" />}
        />
        <StatCard
          title="Completed Events"
          value={s?.completedEvents ?? 0}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          title="Total Revenue Received"
          value={formatBDT(s?.totalRevenue ?? 0)}
          subtitle={`${s?.successfulTransactions ?? 0} successful transactions`}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          title="Completed Awaiting Payment"
          value={s?.completedAwaitingPayment ?? 0}
          subtitle="Customer payment pending"
          icon={<Clock className="h-5 w-5" />}
          tone="saffron"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Monthly Revenue (BDT)</h2>
          <div className="mt-4 h-72 w-full">
            {data?.monthlyRevenue.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5B6762" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#5B6762" }} />
                  <Tooltip
                    formatter={(val) => [formatBDT(Number(val)), "Revenue"]}
                    contentStyle={{ borderRadius: 12, borderColor: "#E5E1D8" }}
                  />
                  <Bar dataKey="revenue" fill="#14332A" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#5B6762]">
                Verified Stripe revenue will chart here once bookings are paid.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Booking Status Mix</h2>
          <div className="mt-4 h-72 w-full">
            {data?.statusDistribution.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusDistribution}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {data.statusDistribution.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#5B6762]">
                No booking data yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Popular Packages & Recent Bookings */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Popular Packages</h2>
          <div className="mt-4 space-y-3">
            {data?.popularPackages.length ? (
              data.popularPackages.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-xl bg-[#FAF8F4] px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#14332A]">{p.packageName}</p>
                    <p className="text-xs text-[#5B6762]">{p.bookings} booking(s)</p>
                  </div>
                  <span className="font-semibold text-[#C26D3A]">{formatBDT(p.revenue)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#5B6762]">No bookings recorded yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#14332A]">Recent Requests</h2>
            <Link
              href="/dashboard/manager/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#C26D3A] hover:underline"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Revenue Overview
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-[#EFECE4] text-xs uppercase text-[#5B6762]">
                <tr>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Package</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE2]">
                {data?.recentBookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 font-medium text-[#14332A]">{b.customerId?.name}</td>
                    <td className="py-3 text-[#5B6762]">{b.packageSnapshot.name}</td>
                    <td className="py-3 text-[#5B6762]">{formatDate(b.eventDate)}</td>
                    <td className="py-3">
                      <StatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
