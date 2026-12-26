import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBDT(amount: number): string {
  return `${Math.round(amount || 0).toLocaleString("en-US")} BDT`;
}

export function formatDate(dateStr?: string | Date): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getDashboardPath(role?: string): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
}

export function getStatusClasses(status?: string): string {
  switch (status) {
    case "Pending":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Confirmed":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "Preparation":
      return "bg-indigo-50 text-indigo-800 border-indigo-200";
    case "In Progress":
      return "bg-purple-50 text-purple-800 border-purple-200";
    case "Completed":
    case "Paid":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "Rejected":
    case "Cancelled":
    case "Failed":
      return "bg-rose-50 text-rose-800 border-rose-200";
    case "Refunded":
      return "bg-slate-100 text-slate-700 border-slate-200";
    default:
      return "bg-stone-100 text-stone-700 border-stone-200";
  }
}

export async function uploadImageToImgBB(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("ImgBB API key is not configured. Please paste an image URL instead.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const data = (await res.json()) as {
    success?: boolean;
    data?: { display_url?: string; url?: string };
    error?: { message?: string };
  };

  if (!res.ok || !data.success || !data.data?.display_url) {
    throw new Error(data.error?.message || "Image upload failed");
  }

  return data.data.display_url;
}
