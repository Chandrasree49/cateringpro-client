"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  CalendarCheck,
  ChevronDown,
  CreditCard,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useSession, signOut } from "@/lib/auth-client";
import { clearCachedJwt } from "@/lib/api";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { PageLoader } from "./ui-primitives";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: UtensilsCrossed },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: Settings },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/manager/packages", label: "Manage Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: CalendarCheck },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: Briefcase },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: CreditCard },
    { href: "/dashboard/manager/profile", label: "Business Profile", icon: Settings },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: Briefcase },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "All Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderKanban },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: CalendarCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
  ],
};

export function DashboardShell({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const user = session?.user as
    | { name?: string; email?: string; image?: string; role?: UserRole }
    | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const currentRole = user?.role ?? "customer";
    if (currentRole !== role) {
      router.replace("/unauthorized");
    }
  }, [isPending, session, user?.role, role, pathname, router]);

  if (isPending || !session || (user?.role ?? "customer") !== role) {
    return (
      <div className="min-h-screen bg-[#FAF8F4]">
        <PageLoader label="Verifying your session..." />
      </div>
    );
  }

  const navItems = ROLE_NAV[role];

  async function handleLogout() {
    await signOut();
    clearCachedJwt();
    toast.success("Logged out");
    router.push("/");
    router.refresh();
  }

  const roleLabel =
    role === "admin"
      ? "Admin Console"
      : role === "manager"
        ? "Catering Manager"
        : "Customer Portal";

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#14332A] text-[#E6EAE7]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Logo variant="light" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-white/75 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 py-4">
        <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4C08F]">
          {roleLabel}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === `/dashboard/${role}`
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[#C26D3A] text-white shadow-sm"
                  : "text-[#CFD8D4] hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#CFD8D4] transition hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4" />
          Back to Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#FAF8F4]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[82vw]">{sidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E1D8] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E1D8] text-[#14332A] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="text-sm font-semibold text-[#14332A]">{roleLabel}</p>
          </div>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center gap-3 rounded-full border border-transparent py-1 pl-2 pr-2 transition hover:border-[#E5E1D8] hover:bg-[#FAF8F4] cursor-pointer"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
            >
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-[#14332A] leading-tight">
                  {user?.name ?? "User"}
                </p>
                <p className="text-xs text-[#5B6762] leading-tight">{user?.email}</p>
              </div>
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name ?? "User"}
                  className="h-9 w-9 rounded-full border border-[#E5E1D8] object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14332A] text-xs font-bold text-white">
                  {(user?.name?.[0] ?? "U").toUpperCase()}
                </span>
              )}
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-[#5B6762] transition-transform",
                  profileOpen && "rotate-180",
                )}
              />
            </button>

            {profileOpen ? (
              <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white shadow-xl">
                <div className="border-b border-[#F0ECE2] bg-[#FAF8F4] px-4 py-3">
                  <p className="truncate text-sm font-semibold text-[#14332A]">
                    {user?.name ?? "User"}
                  </p>
                  <p className="truncate text-xs text-[#5B6762]">{user?.email}</p>
                  <span className="mt-1.5 inline-block rounded-full bg-[#EDF2EE] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#14332A]">
                    {role}
                  </span>
                </div>
                <div className="p-1.5">
                  <Link
                    href={`/dashboard/${role}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#14332A] transition hover:bg-[#EDF2EE]"
                  >
                    <Settings className="h-4 w-4 text-[#C26D3A]" />
                    Profile Settings
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#14332A] transition hover:bg-[#EDF2EE]"
                  >
                    <Home className="h-4 w-4 text-[#5B6762]" />
                    Back to Website
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      void handleLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
