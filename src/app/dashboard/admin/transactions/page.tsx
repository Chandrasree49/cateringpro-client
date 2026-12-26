"use client";

import { useEffect, useState } from "react";
import { Clock, CreditCard, Receipt, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem, TransactionItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatCard, StatusBadge, TableSkeleton } from "@/components/ui-primitives";

interface AdminTransactionsData {
  transactions: TransactionItem[];
  awaitingPayment: BookingItem[];
  summary: {
    totalRevenue: number;
    successfulTransactions: number;
    pendingTransactions: number;
    failedTransactions: number;
    refundedTransactions: number;
    awaitingPaymentCount: number;
    awaitingPaymentAmount: number;
  };
}

export default function AdminTransactionsPage() {
  const [data, setData] = useState<AdminTransactionsData | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = statusFilter ? `?status=${statusFilter}` : "";
    void apiRequest<AdminTransactionsData>(`/api/payments/admin/all${qs}`, { auth: true })
      .then((res) => setData(res.data))
      .catch(() => toast.error("Failed to load transactions"))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14332A]">
            Platform Transactions
          </h1>
          <p className="mt-1 text-sm text-[#5B6762]">
            Audit every verified Stripe transaction and monitor completed bookings awaiting payment.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatBDT(data?.summary.totalRevenue ?? 0)}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          title="Successful Payments"
          value={data?.summary.successfulTransactions ?? 0}
          icon={<CreditCard className="h-5 w-5" />}
          tone="forest"
        />
        <StatCard
          title="Awaiting Payment"
          value={data?.summary.awaitingPaymentCount ?? 0}
          subtitle={formatBDT(data?.summary.awaitingPaymentAmount ?? 0)}
          icon={<Clock className="h-5 w-5" />}
          tone="saffron"
        />
        <StatCard
          title="Failed / Refunded"
          value={`${data?.summary.failedTransactions ?? 0} / ${data?.summary.refundedTransactions ?? 0}`}
          icon={<Receipt className="h-5 w-5" />}
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : !data?.transactions.length ? (
        <EmptyState
          icon={<Receipt className="h-6 w-6" />}
          title="No transactions found"
          description="Verified Stripe transactions will appear here once customers settle completed bookings."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase text-[#5B6762]">
              <tr>
                <th className="px-5 py-3.5">Transaction ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Manager</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE2]">
              {data.transactions.map((tx) => (
                <tr key={tx._id} className="hover:bg-[#FAF8F4]/60">
                  <td className="px-5 py-4 font-mono text-xs text-[#14332A]">
                    {tx.transactionId}
                  </td>
                  <td className="px-5 py-4 text-[#14332A]">{tx.customerId?.name}</td>
                  <td className="px-5 py-4 text-[#5B6762]">
                    {tx.managerId?.businessName || tx.managerId?.name}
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
