"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./logo";

export function Footer() {
  const [email, setEmail] = useState("");

  function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed to CaterPro seasonal menus & updates!");
    setEmail("");
  }

  return (
    <footer className="border-t border-[#23473C] bg-[#14332A] text-[#E6EAE7]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Logo variant="light" />
            <p className="text-sm leading-relaxed text-[#C2CCC8]">
              Curating unforgettable culinary experiences for weddings, corporate summits, and
              celebrations with transparent fixed pricing and pay-after-completion peace of mind.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* New X logo (not old Twitter bird) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on X"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-[#C26D3A] hover:bg-[#C26D3A]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-[#C26D3A] hover:bg-[#C26D3A]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3H10v8h3.5z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-[#C26D3A] hover:bg-[#C26D3A]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="CaterPro on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-[#C26D3A] hover:bg-[#C26D3A]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.08 8.22C14.27 8.22 13.38 9.21 12.92 9.93V8.5H9.55C9.6 9.48 9.55 19.5 9.55 19.5H12.92V13.36C12.92 13.03 12.95 12.7 13.05 12.46C13.31 11.8 13.91 11.12 14.92 11.12C16.25 11.12 16.78 12.13 16.78 13.62V19.5H20.15L20.44 13.02Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#C2CCC8]">
              <li>
                <Link href="/" className="transition hover:text-[#F0A45F]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/packages" className="transition hover:text-[#F0A45F]">
                  Catering Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#F0A45F]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-[#F0A45F]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-[#F0A45F]">
                  Become a Partner
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#C2CCC8]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C26D3A]" />
                <span>Road 11, Banani, Dhaka 1213, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C26D3A]" />
                <span>+880 1700-245890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C26D3A]" />
                <span>hello@caterpro.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter (UI only) */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white">Seasonal Newsletter</h3>
            <p className="mt-3 text-sm text-[#C2CCC8]">
              Receive curated banquet ideas and new catering partner announcements.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-stone-400 focus:border-[#C26D3A] focus:outline-none"
                aria-label="Newsletter email"
              />
              <button
                type="submit"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#C26D3A] text-white transition hover:bg-[#A85A2B] cursor-pointer"
                aria-label="Subscribe"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9EADA7] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Fixed Pricing &bull; Verified Partners &bull; Pay After Event Completion</p>
        </div>
      </div>
    </footer>
  );
}
