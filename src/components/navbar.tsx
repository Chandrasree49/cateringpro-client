"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./logo";
import { useSession, signOut } from "@/lib/auth-client";
import { clearCachedJwt } from "@/lib/api";
import { cn, getDashboardPath } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user as
    | { name?: string; email?: string; image?: string; role?: string }
    | undefined;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleLogout() {
    try {
      await signOut();
      clearCachedJwt();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E1D8] bg-[#FAF8F4]/92 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#EDF2EE] text-[#14332A] font-semibold"
                    : "text-[#5B6762] hover:bg-[#EDF2EE]/70 hover:text-[#14332A]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-xl bg-[#ECE7DD]" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-full border border-[#E5E1D8] bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#14332A] transition hover:border-[#14332A]/40 cursor-pointer"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name ?? "User"}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#14332A] text-xs font-bold text-white">
                    {(user.name?.[0] ?? "U").toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name ?? "Account"}</span>
                <ChevronDown className="h-4 w-4 text-[#5B6762]" />
              </button>

              {dropdownOpen ? (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E5E1D8] bg-white shadow-xl">
                  <div className="border-b border-[#F0ECE2] bg-[#FAF8F4] px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[#14332A]">{user.name}</p>
                    <p className="truncate text-xs text-[#5B6762]">{user.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-[#EDF2EE] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#14332A]">
                      {user.role ?? "customer"}
                    </span>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href={getDashboardPath(user.role)}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#14332A] transition hover:bg-[#EDF2EE]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#C26D3A]" />
                      Dashboard
                    </Link>
                    <Link
                      href={`${getDashboardPath(user.role)}/profile`}
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#14332A] transition hover:bg-[#EDF2EE]"
                    >
                      <UserIcon className="h-4 w-4 text-[#5B6762]" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-outline !py-2">
                Login
              </Link>
              <Link href="/register" className="btn-primary !py-2">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5E1D8] bg-white text-[#14332A] md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="border-t border-[#E5E1D8] bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-2.5 text-sm font-medium",
                    active
                      ? "bg-[#EDF2EE] text-[#14332A] font-semibold"
                      : "text-[#5B6762] hover:bg-[#EDF2EE]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-[#F0ECE2] pt-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-2 pb-2">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name ?? "User"}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14332A] text-xs font-bold text-white">
                      {(user.name?.[0] ?? "U").toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#14332A]">{user.name}</p>
                    <p className="truncate text-xs text-[#5B6762]">{user.email}</p>
                  </div>
                </div>
                <Link
                  href={getDashboardPath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-outline w-full !border-rose-200 !text-rose-600 hover:!bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
