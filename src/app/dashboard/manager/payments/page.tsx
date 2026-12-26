"use client";

import { useEffect, useState } from "react";
import { Clock, CreditCard, Receipt, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { BookingItem, TransactionItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { EmptyState, StatCard, StatusBadge, TableSkeleton } from "@/components/ui-primitives";

interface ManagerPaymentsData {
  transactions: TransactionItem[];
  awaitingPayment: BookingItem[];
  summary: {
    totalRevenueReceived: number;
    successfulTransactions: number;
    pendingPaymentsAmount: number;
    awaitingPaymentCount: number;
  };
}

export default function ManagerPaymentsPage() {
  const [data, setData] = useState<ManagerPaymentsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<ManagerPaymentsData>("/api/payments/manager/mine", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => toast.error("Failed to load payment records"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14332A]">
          Payment & Revenue Overview
        </h1>
        <p className="mt-1 text-sm text-[#5B6762]">
          All payment statuses are updated strictly after server-side Stripe verification.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue Received"
          value={formatBDT(data?.summary.totalRevenueReceived ?? 0)}
          icon={<TrendingUp className="h-5 w-5" />}
          tone="emerald"
        />
        <StatCard
          title="Successful Transactions"
          value={data?.summary.successfulTransactions ?? 0}
          icon={<CreditCard className="h-5 w-5" />}
          tone="forest"
        />
        <StatCard
          title="Awaiting Payment Count"
          value={data?.summary.awaitingPaymentCount ?? 0}
          icon={<Clock className="h-5 w-5" />}
          tone="saffron"
        />
        <StatCard
          title="Pending Amount"
          value={formatBDT(data?.summary.pendingPaymentsAmount ?? 0)}
          icon={<Receipt className="h-5 w-5" />}
        />
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <>
          {data?.awaitingPayment.length ? (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-bold text-[#14332A]">
                Completed Events Awaiting Payment
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-amber-200 bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-amber-100 bg-amber-50/60 text-xs font-semibold uppercase text-amber-900">
                    <tr>
                      <th className="px-5 py-3">Booking</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Event Date</th>
                      <th className="px-5 py-3">Amount Due</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE2]">
                    {data.awaitingPayment.map((b) => (
                      <tr key={b._id}>
                        <td className="px-5 py-3.5 font-semibold text-[#14332A]">
                          {b.packageSnapshot.name}
                        </td>
                        <td className="px-5 py-3.5 text-[#5B6762]">{b.customerId?.name}</td>
                        <td className="px-5 py-3.5 text-[#5B6762]">{formatDate(b.eventDate)}</td>
                        <td className="px-5 py-3.5 font-semibold text-[#14332A]">
                          {formatBDT(b.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status="Pending" label="Awaiting Payment" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[#14332A]">Transaction History</h2>
            {!data?.transactions.length ? (
              <EmptyState
                icon={<Receipt className="h-6 w-6" />}
                title="No transactions yet"
                description="Completed customer payments will appear here with unique Stripe transaction IDs."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#E5E1D8] bg-white">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead className="border-b border-[#E5E1D8] bg-[#FAF8F4] text-xs font-semibold uppercase text-[#5B6762]">
                    <tr>
                      <th className="px-5 py-3.5">Transaction ID</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Method</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE2]">
                    {data.transactions.map((tx) => (
                      <tr key={tx._id}>
                        <td className="px-5 py-4 font-mono text-xs text-[#14332A]">
                          {tx.transactionId}
                        </td>
                        <td className="px-5 py-4 text-[#14332A]">{tx.customerId?.name}</td>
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
        </>
      )}
    </div>
  );
}
