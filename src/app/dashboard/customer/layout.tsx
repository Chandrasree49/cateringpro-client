import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="customer">{children}</DashboardShell>;
}
