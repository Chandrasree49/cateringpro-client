import { Check } from "lucide-react";
import type { BookingStatus } from "@/lib/types";

const STEPS: BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
];

export function BookingProgressTracker({
  status,
  paymentStatus,
}: {
  status: BookingStatus;
  paymentStatus: string;
}) {
  if (status === "Cancelled" || status === "Rejected") {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        This booking was {status.toLowerCase()}.
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(status);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-[540px] items-center">
        {[...STEPS, "Paid"].map((label, idx) => {
          const isPaidStep = label === "Paid";
          const completed = isPaidStep
            ? paymentStatus === "Paid"
            : idx <= currentIdx;
          const active = isPaidStep
            ? status === "Completed" && paymentStatus !== "Paid"
            : idx === currentIdx;

          return (
            <div key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                    completed
                      ? "border-[#14332A] bg-[#14332A] text-white"
                      : active
                        ? "border-[#C26D3A] bg-[#F9EDE5] text-[#C26D3A]"
                        : "border-[#D8D3C8] bg-white text-[#8C9691]"
                  }`}
                >
                  {completed ? <Check className="h-4 w-4" /> : idx + 1}
                </span>
                <span
                  className={`whitespace-nowrap text-[11px] font-semibold ${
                    completed || active ? "text-[#14332A]" : "text-[#8C9691]"
                  }`}
                >
                  {label}
                </span>
              </div>
              {idx < 5 ? (
                <div
                  className={`mx-2 h-0.5 flex-1 ${
                    idx < currentIdx || (isPaidStep === false && idx === 4 && paymentStatus === "Paid")
                      ? "bg-[#14332A]"
                      : "bg-[#E5E1D8]"
                  }`}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
