"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { PackageItem } from "@/lib/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { PageLoader } from "@/components/ui-primitives";

export default function PackageDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session } = useSession();

  const [pkg, setPkg] = useState<PackageItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Booking form state
  const [eventType, setEventType] = useState("Wedding");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(50);
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const user = session?.user as { role?: string; name?: string } | undefined;

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequest<PackageItem>(`/api/packages/${params.id}`);
        setPkg(res.data);
        setGuestCount(res.data.minGuests);
      } catch {
        setPkg(null);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) void load();
  }, [params.id]);

  async function handleBook(e: FormEvent) {
    e.preventDefault();
    if (!pkg) return;

    if (!user) {
      toast.info("Please log in as a Customer to book this package");
      router.push(`/login?next=/packages/${pkg._id}`);
      return;
    }

    if (user.role !== "customer") {
      toast.error("Only Customer accounts can submit booking requests");
      return;
    }

    if (guestCount < pkg.minGuests) {
      toast.error(`Minimum guest requirement is ${pkg.minGuests}`);
      return;
    }

    if (!eventDate || !eventLocation.trim()) {
      toast.error("Please provide the event date and location");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ _id: string }>("/api/bookings", {
        method: "POST",
        auth: true,
        body: {
          packageId: pkg._id,
          eventType,
          eventDate,
          eventLocation: eventLocation.trim(),
          guestCount: Number(guestCount),
          specialRequirements: specialRequirements.trim(),
        },
      });
      toast.success(res.message);
      router.push(`/dashboard/customer/bookings/${res.data._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit booking request");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <PageLoader label="Loading package details..." />;

  if (!pkg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#14332A]">Package Not Found</h1>
        <p className="mt-3 text-sm text-[#5B6762]">
          This catering package may have been removed or is currently unavailable.
        </p>
        <Link href="/packages" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to All Packages
        </Link>
      </div>
    );
  }

  const categoryName =
    typeof pkg.categoryId === "object" ? pkg.categoryId.name : "Catering";
  const manager = pkg.managerId;
  const estimatedTotal = pkg.pricePerPerson * Math.max(0, Number(guestCount) || 0);
  const minDate = new Date().toISOString().split("T")[0];

  // Group menu items by foodCategory
  const groupedMenu = pkg.menuItems.reduce<Record<string, typeof pkg.menuItems>>((acc, item) => {
    const key = item.foodCategory || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B6762] hover:text-[#14332A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Catering Packages
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* LEFT COLUMN: Gallery, Info, Full Menu, Manager, Reviews */}
        <div className="space-y-8 lg:col-span-7">
          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-3xl border border-[#E5E1D8] bg-[#ECE7DD]">
              <img
                src={pkg.images[activeImage] ?? pkg.images[0]}
                alt={pkg.name}
                className="h-full w-full object-cover"
              />
            </div>
            {pkg.images.length > 1 ? (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {pkg.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                      activeImage === i ? "border-[#C26D3A]" : "border-transparent opacity-75"
                    }`}
                  >
                    <img src={img} alt={`${pkg.name} ${i + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Core Package Details */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full bg-[#EDF2EE] px-3 py-1 text-xs font-semibold text-[#14332A]">
                {categoryName}
              </span>
              {pkg.ratingCount > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F9EDE5] px-3 py-1 text-xs font-semibold text-[#C26D3A]">
                  <Star className="h-3.5 w-3.5 fill-[#C26D3A]" />
                  {pkg.ratingAverage.toFixed(1)} ({pkg.ratingCount} reviews)
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5B6762]">
                <Users className="h-3.5 w-3.5" />
                Minimum {pkg.minGuests} guests
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-bold text-[#14332A] sm:text-4xl">
              {pkg.name}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#424D48] sm:text-base">
              {pkg.description}
            </p>
            {pkg.additionalInfo ? (
              <div className="mt-4 rounded-2xl border border-[#DCE3DD] bg-[#EDF2EE] p-4 text-sm text-[#14332A]">
                <strong className="font-semibold">Included Service Notes:</strong>{" "}
                {pkg.additionalInfo}
              </div>
            ) : null}
          </div>

          {/* Included Menu Items */}
          <div className="rounded-3xl border border-[#E5E1D8] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14332A] text-[#F0A45F]">
                <UtensilsCrossed className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14332A]">
                  Included Menu Items
                </h2>
                <p className="text-xs text-[#5B6762]">
                  {pkg.menuItems.length} chef-prepared dishes included in this fixed package
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {Object.entries(groupedMenu).map(([course, items]) => (
                <div key={course}>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#C26D3A]">
                    {course}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {items.map((item, idx) => (
                      <div
                        key={item._id ?? idx}
                        className="flex gap-3 rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-3.5"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EDF2EE] text-[#14332A]">
                            <UtensilsCrossed className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#14332A]">{item.name}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#5B6762]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Catering Partner Card */}
          <div className="rounded-3xl border border-[#E5E1D8] bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C26D3A]">
              Catered By
            </p>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
              {manager?.businessImage || manager?.image ? (
                <img
                  src={manager.businessImage || manager.image}
                  alt={manager.businessName || manager.name}
                  className="h-16 w-16 rounded-2xl object-cover"
                />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#14332A] text-white">
                  <Building2 className="h-7 w-7" />
                </span>
              )}
              <div className="flex-1">
                <h3 className="font-display text-xl font-bold text-[#14332A]">
                  {manager?.businessName || manager?.name || "Verified Catering Partner"}
                </h3>
                {manager?.businessDescription ? (
                  <p className="mt-1 text-xs leading-relaxed text-[#5B6762]">
                    {manager.businessDescription}
                  </p>
                ) : null}
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#5B6762]">
                  {manager?.businessAddress ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#C26D3A]" />
                      {manager.businessAddress}
                    </span>
                  ) : null}
                  {manager?.businessPhone || manager?.phone ? (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-[#C26D3A]" />
                      {manager.businessPhone || manager.phone}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Reviews */}
          {pkg.reviews && pkg.reviews.length > 0 ? (
            <div className="rounded-3xl border border-[#E5E1D8] bg-white p-6">
              <h2 className="font-display text-2xl font-bold text-[#14332A]">Customer Reviews</h2>
              <div className="mt-4 space-y-4">
                {pkg.reviews.map((rev) => (
                  <div key={rev._id} className="rounded-2xl border border-[#EFECE4] bg-[#FAF8F4] p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#14332A]">
                        {rev.customerId?.name ?? "Customer"}
                      </span>
                      <span className="text-xs text-[#5B6762]">{formatDate(rev.createdAt)}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-0.5 text-[#C26D3A]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#C26D3A]" />
                      ))}
                    </div>
                    <p className="mt-2 text-sm text-[#424D48]">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* RIGHT COLUMN: Sticky Fixed-Price Booking Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#E5E1D8] bg-white p-6 shadow-lg sm:p-7">
            <div className="flex items-baseline justify-between border-b border-[#F0ECE2] pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6762]">
                  Fixed Price Per Guest
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-[#14332A]">
                  {formatBDT(pkg.pricePerPerson)}
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Pay After Event
              </span>
            </div>

            <form onSubmit={handleBook} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                  Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="input-field"
                >
                  <option>Wedding</option>
                  <option>Corporate Event</option>
                  <option>Birthday Party</option>
                  <option>Outdoor Event</option>
                  <option>Family Gathering</option>
                  <option>Anniversary</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                    Event Date
                  </label>
                  <input
                    type="date"
                    min={minDate}
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                    Guests (Min {pkg.minGuests})
                  </label>
                  <input
                    type="number"
                    min={pkg.minGuests}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                  Event Venue / Location
                </label>
                <input
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="Full venue address or hall name"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                  Special Requirements (Optional)
                </label>
                <textarea
                  rows={3}
                  value={specialRequirements}
                  onChange={(e) => setSpecialRequirements(e.target.value)}
                  placeholder="Allergies, serving time, setup notes..."
                  className="input-field"
                />
              </div>

              {/* Calculation Preview */}
              <div className="rounded-2xl border border-[#DCE3DD] bg-[#EDF2EE] p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#5B6762]">
                  <span>
                    {formatBDT(pkg.pricePerPerson)} &times; {Math.max(0, Number(guestCount) || 0)}{" "}
                    guests
                  </span>
                  <span className="font-medium text-[#14332A]">{formatBDT(estimatedTotal)}</span>
                </div>
                <div className="flex justify-between border-t border-[#D1DAD3] pt-2 font-bold text-[#14332A]">
                  <span>Estimated Total</span>
                  <span>{formatBDT(estimatedTotal)}</span>
                </div>
                <p className="text-[11px] text-[#5B6762]">
                  Final total is verified and calculated securely on our server. No payment is
                  required until after the catering service is completed.
                </p>
              </div>

              <button type="submit" disabled={submitting} className="btn-accent w-full !py-3">
                {submitting ? "Submitting Request..." : "Book This Package"}
              </button>
            </form>

            <div className="mt-5 space-y-2 border-t border-[#F0ECE2] pt-4 text-xs text-[#5B6762]">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero advance payment upon confirmation
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#14332A]" />
                Secure server-verified Stripe payment after event
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
