"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Package,
  TrendingUp,
  Users,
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
import { formatBDT } from "@/lib/utils";
import { PageLoader, StatCard } from "@/components/ui-primitives";

const PIE_COLORS = ["#14332A", "#C26D3A", "#3B82F6", "#6366F1", "#10B981", "#F43F5E", "#94A3B8"];

interface AdminAnalytics {
  stats: {
    totalCustomers: number;
    totalManagers: number;
    totalPackages: number;
    totalBookings: number;
    completedEvents: number;
    totalRevenueReceived: number;
    successfulTransactions: number;
    awaitingPaymentCount: number;
    awaitingPaymentAmount: number;
  };
  statusDistribution: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; transactions: number }[];
  bookingsPerManager: {
    _id: string;
    managerName: string;
    totalBookings: number;
    completedBookings: number;
    revenue: number;
  }[];
  popularPackages: {
    _id: string;
    packageName: string;
    categoryName: string;
    bookings: number;
    revenue: number;
  }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<AdminAnalytics>("/api/analytics/admin", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading platform analytics..." />;
  const s = data?.stats;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">
          Platform Admin Overview
        </h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          Real-time statistics powered by MongoDB aggregation pipelines across all CaterPro
          stakeholders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Registered Customers"
          value={s?.totalCustomers ?? 0}
          icon={<Users className="h-5 w-5" />}
          tone="forest"
        />
        <StatCard
          title="Catering Managers"
          value={s?.totalManagers ?? 0}
          icon={<Briefcase className="h-5 w-5" />}
          tone="saffron"
        />
        <StatCard
          title="Catering Packages"
          value={s?.totalPackages ?? 0}
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          title="Total Bookings"
          value={s?.totalBookings ?? 0}
          icon={<CalendarCheck className="h-5 w-5" />}
        />
        <StatCard
          title="Completed Events"
          value={s?.completedEvents ?? 0}
          subtitle={`${s?.awaitingPaymentCount ?? 0} awaiting payment`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          title="Total Revenue Received"
          value={formatBDT(s?.totalRevenueReceived ?? 0)}
          subtitle={`${s?.successfulTransactions ?? 0} verified payments`}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Monthly Revenue (BDT)</h2>
          <div className="mt-4 h-72">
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
                Verified monthly revenue will appear here after payments are settled.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Booking Status Share</h2>
          <div className="mt-4 h-72">
            {data?.statusDistribution.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusDistribution}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={55}
                    outerRadius={88}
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
                No bookings recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Aggregation Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Bookings Per Manager</h2>
          <div className="mt-4 space-y-2.5">
            {data?.bookingsPerManager.length ? (
              data.bookingsPerManager.map((m) => (
                <div
                  key={m._id}
                  className="flex items-center justify-between rounded-xl bg-[#FAF8F4] px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#14332A]">{m.managerName || "Manager"}</p>
                    <p className="text-xs text-[#5B6762]">
                      {m.totalBookings} total • {m.completedBookings} completed
                    </p>
                  </div>
                  <span className="font-semibold text-[#C26D3A]">{formatBDT(m.revenue)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#5B6762]">No manager bookings yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#14332A]">Most Popular Packages</h2>
          <div className="mt-4 space-y-2.5">
            {data?.popularPackages.length ? (
              data.popularPackages.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-xl bg-[#FAF8F4] px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#14332A]">{p.packageName}</p>
                    <p className="text-xs text-[#5B6762]">
                      {p.categoryName} • {p.bookings} booking(s)
                    </p>
                  </div>
                  <span className="font-semibold text-[#14332A]">{formatBDT(p.revenue)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#5B6762]">No popular packages data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
