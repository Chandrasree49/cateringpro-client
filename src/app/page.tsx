"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  CreditCard,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { CategoryItem, PackageItem, ReviewItem } from "@/lib/types";
import { PackageCard } from "@/components/package-card";
import { EmptyState, PackageCardSkeleton } from "@/components/ui-primitives";

const STEPS = [
  {
    step: "01",
    title: "Explore Packages",
    desc: "Compare curated fixed-price catering packages, complete menus, and verified catering partners.",
    icon: Search,
  },
  {
    step: "02",
    title: "Submit Event Request",
    desc: "Choose your event date, venue, guest count, and dietary notes with instant total calculation.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Manager Confirms",
    desc: "Your catering manager reviews availability and confirms your booking — zero advance payment needed.",
    icon: ChefHat,
  },
  {
    step: "04",
    title: "Celebrate & Pay Securely",
    desc: "Enjoy your event, then pay the full fixed amount securely via Stripe only after completion.",
    icon: CreditCard,
  },
];

const BENEFITS = [
  {
    title: "Verified Catering Partners",
    desc: "Every kitchen and catering manager is reviewed and authorized by our admin team before publishing.",
    icon: ShieldCheck,
  },
  {
    title: "Flexible Catering Packages",
    desc: "Weddings, corporate summits, birthdays, outdoor grills, and intimate family feasts in one place.",
    icon: UtensilsCrossed,
  },
  {
    title: "Transparent Fixed Pricing",
    desc: "Clear per-person pricing multiplied by guest count — calculated server-side with zero hidden surprises.",
    icon: Wallet,
  },
  {
    title: "Easy Booking Management",
    desc: "Track every milestone from Pending and Confirmed through Preparation, In Progress, and Completed.",
    icon: CalendarCheck,
  },
  {
    title: "Pay After Completion",
    desc: "No upfront deposits or risky transfers. Settle your full balance online via Stripe once service finishes.",
    icon: CreditCard,
  },
];

export default function HomePage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [pkgRes, catRes, revRes] = await Promise.all([
          apiRequest<PackageItem[]>("/api/packages?featured=true&limit=6"),
          apiRequest<CategoryItem[]>("/api/categories"),
          apiRequest<ReviewItem[]>("/api/reviews?limit=3"),
        ]);
        if (!active) return;
        setPackages(pkgRes.data ?? []);
        setCategories(catRes.data ?? []);
        setReviews(revRes.data ?? []);
      } catch {
        // Fallback: keep empty states cleanly rendered
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E5E1D8] bg-[#14332A] text-[#FAF8F4]">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 25%, #C26D3A 0%, transparent 45%), radial-gradient(circle at 80% 75%, #2D6A57 0%, transparent 50%)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#F4C08F]">
              <Sparkles className="h-3.5 w-3.5" />
              Curated Catering Platform
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              Exceptional Catering, <span className="text-[#F0A45F]">Effortlessly</span> Orchestrated.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#D0DAD5] sm:text-lg">
              Discover verified catering ateliers with transparent fixed per-person pricing, full
              menu visibility, and pay-after-completion security for every wedding, summit, and
              celebration.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href="/packages" className="btn-accent !px-6 !py-3 !text-sm">
                Explore Catering Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Become a Catering Partner
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-medium text-[#C2CCC8]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F0A45F]" />
                No advance deposits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F0A45F]" />
                Full menu included upfront
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F0A45F]" />
                Verified Stripe checkout
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="aspect-[4/5] overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=80"
                    alt="Elegant banquet table spread"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80"
                    alt="Wedding dining setup"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="font-display text-lg font-bold text-[#F4C08F]">
                    Pay After Completion
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#D0DAD5]">
                    Only settle your full fixed bill once your catering manager delivers the event.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. FEATURED CATERING PACKAGES (DYNAMIC) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
              Handpicked Menus
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#14332A] sm:text-4xl">
              Featured Catering Packages
            </h2>
          </div>
          <Link href="/packages" className="btn-outline">
            View All Packages
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <PackageCardSkeleton key={i} />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed className="h-6 w-6" />}
              title="No featured packages yet"
              description="Catering partners are preparing their seasonal menus. Check back soon or explore all catering services."
              action={
                <Link href="/packages" className="btn-primary">
                  Browse All Services
                </Link>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg, idx) => (
                <motion.div
                  key={pkg._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <PackageCard pkg={pkg} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. HOW CATERPRO WORKS */}
      <section className="border-y border-[#E5E1D8] bg-[#EDF2EE] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
              Simple Process
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#14332A] sm:text-4xl">
              How CaterPro Works
            </h2>
            <p className="mt-3 text-sm text-[#5B6762] sm:text-base">
              From discovering your perfect menu to settling your bill after a flawless event — four
              clear steps.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="flex flex-col rounded-2xl border border-[#DCE3DD] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#14332A] text-[#F0A45F]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl font-bold text-[#E5E1D8]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-[#14332A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5B6762]">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. POPULAR CATERING CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
            Tailored For Every Occasion
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#14332A] sm:text-4xl">
            Popular Catering Categories
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(categories.length > 0 ? categories : []).map((cat) => (
            <Link
              key={cat._id}
              href={`/packages?category=${cat.slug}`}
              className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-2xl border border-[#E5E1D8]"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D211B]/90 via-[#0D211B]/35 to-transparent" />
              <div className="relative p-6 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#F4C08F]">
                  {cat.packageCount ?? 0} Package{(cat.packageCount ?? 0) === 1 ? "" : "s"}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold">{cat.name}</h3>
                <p className="mt-1 text-xs text-[#DCE4E0] line-clamp-2">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. WHY CHOOSE CATERPRO */}
      <section className="border-t border-[#E5E1D8] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
              Built For Confidence
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#14332A] sm:text-4xl">
              Why Choose CaterPro?
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="rounded-2xl border border-[#E5E1D8] bg-[#FAF8F4] p-6 transition hover:border-[#C26D3A]/40 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F9EDE5] text-[#C26D3A]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#14332A]">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5B6762]">{b.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER TESTIMONIALS (DYNAMIC) */}
      {reviews.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
              Guest Stories
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#14332A] sm:text-4xl">
              Trusted by Event Hosts
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="flex flex-col rounded-2xl border border-[#E5E1D8] bg-white p-6"
              >
                <div className="flex items-center gap-1 text-[#C26D3A]">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-[#C26D3A]" />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-[#1C2421]">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="mt-5 flex items-center gap-3 border-t border-[#F0ECE2] pt-4">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDF2EE] text-xs font-bold text-[#14332A]">
                    {(rev.customerId?.name?.[0] ?? "G").toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#14332A]">
                      {rev.customerId?.name ?? "Verified Host"}
                    </p>
                    <p className="text-xs text-[#5B6762]">
                      {typeof rev.packageId === "object" ? rev.packageId?.name : "CaterPro Event"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 7. PARTNER CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-[#14332A] px-6 py-14 text-center text-white sm:px-12 md:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F0A45F]">
            For Catering Businesses
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-bold sm:text-4xl">
            Grow Your Catering Business With CaterPro
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#D0DAD5] sm:text-base">
            Showcase your signature packages, manage every booking milestone from a dedicated
            dashboard, and track verified Stripe revenue with zero spreadsheet chaos.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link href="/contact" className="btn-accent !px-6 !py-3">
              Apply as a Partner
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/packages"
              className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              See Partner Packages
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
