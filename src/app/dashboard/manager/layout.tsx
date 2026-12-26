import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function ManagerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="manager">{children}</DashboardShell>;
}
