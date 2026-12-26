"use client";

import { useState, type FormEvent } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest("/api/contact", {
        method: "POST",
        body: { name, email, phone, subject, message },
      });
      toast.success(res.message);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C26D3A]">
          We&apos;re Here To Help
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#14332A]">Contact CaterPro</h1>
        <p className="mt-3 text-sm text-[#5B6762] sm:text-base">
          Questions about bookings, becoming a verified catering partner, or event planning? Reach
          out to our concierge team.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          {[
            { icon: MapPin, title: "Studio Office", value: "Road 11, Banani, Dhaka 1213, Bangladesh" },
            { icon: Phone, title: "Concierge Phone", value: "+880 1700-245890" },
            { icon: Mail, title: "Email Support", value: "hello@caterpro.com" },
            { icon: Clock, title: "Hours", value: "Daily, 9:00 AM – 9:00 PM (BST)" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-[#E5E1D8] bg-white p-5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF2EE] text-[#14332A]">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#14332A]">{item.title}</h2>
                  <p className="mt-1 text-sm text-[#5B6762]">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#E5E1D8] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold text-[#14332A]">Send Us a Message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                Phone (Optional)
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Partner onboarding / Event inquiry"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
              Message
            </label>
            <textarea
              rows={5}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how we can help..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-accent !px-6 !py-3">
            <Send className="h-4 w-4" />
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
