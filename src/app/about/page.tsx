import Link from "next/link";
import { ArrowRight, Award, HeartHandshake, ShieldCheck, UtensilsCrossed } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
            Our Story
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight text-[#14332A] sm:text-5xl">
            Bringing Clarity & Craft to Event Catering
          </h1>
          <p className="text-base leading-relaxed text-[#424D48]">
            Planning weddings, corporate summits, birthdays, and family gatherings shouldn&apos;t
            mean chasing dozens of caterers across phone calls and scattered chats. CaterPro
            centralizes verified culinary teams, transparent fixed-price packages, complete menu
            visibility, and reliable booking progress into one serene workspace.
          </p>
          <p className="text-base leading-relaxed text-[#424D48]">
            Our pay-after-completion model puts trust first: hosts book without upfront pressure,
            catering managers focus on hospitality excellence, and every payment is securely
            verified online once service succeeds.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/packages" className="btn-primary">
              Explore Catering Services
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-outline">
              Get in Touch
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80"
            alt="Plated gourmet dish"
            className="aspect-[3/4] w-full rounded-3xl object-cover shadow-lg"
          />
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80"
            alt="Curated culinary spread"
            className="mt-8 aspect-[3/4] w-full rounded-3xl object-cover shadow-lg"
          />
        </div>
      </div>

      <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Partners",
            desc: "Every catering manager is approved by the CaterPro Admin team.",
          },
          {
            icon: UtensilsCrossed,
            title: "Menu Transparency",
            desc: "See every dish, course, and serving detail before booking.",
          },
          {
            icon: HeartHandshake,
            title: "Pay After Service",
            desc: "Full payment opens only after your event is marked Completed.",
          },
          {
            icon: Award,
            title: "Consistent Quality",
            desc: "Verified customer reviews help every future host choose confidently.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-[#E5E1D8] bg-white p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDF2EE] text-[#14332A]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-xl font-bold text-[#14332A]">{item.title}</h2>
              <p className="mt-2 text-sm text-[#5B6762]">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
