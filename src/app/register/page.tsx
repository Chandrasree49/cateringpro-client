"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Upload, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { signIn, signUp } from "@/lib/auth-client";
import { clearCachedJwt } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/utils";
import { Logo } from "@/components/logo";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);
    try {
      const result = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      } as Parameters<typeof signUp.email>[0]);

      if (result.error) {
        toast.error(result.error.message || "Could not create account");
        return;
      }

      clearCachedJwt();
      toast.success("Account created! Welcome to CaterPro.");
      router.push("/dashboard/customer");
      router.refresh();
    } catch {
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignup() {
    setGoogleLoading(true);
    try {
      clearCachedJwt();
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard/customer",
      });
    } catch {
      toast.error("Google sign-up could not be started");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-[#E5E1D8] bg-white shadow-xl lg:grid-cols-2">
        {/* Visual Side */}
        <div className="relative hidden flex-col justify-between bg-[#14332A] p-10 text-white lg:flex">
          <img
            src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=80"
            alt="Catering buffet setup"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="relative">
            <Logo variant="light" />
          </div>
          <div className="relative space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#F0A45F]">
              Join CaterPro
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight">
              Plan unforgettable events with complete pricing transparency.
            </h1>
            <p className="text-sm text-[#D0DAD5]">
              All new accounts start as Customer accounts. Catering Manager access is granted solely
              through Admin approval.
            </p>
          </div>
        </div>

        {/* Form Side */}
        <div className="p-8 sm:p-10">
          <h2 className="font-display text-3xl font-bold text-[#14332A]">Create Account</h2>
          <p className="mt-2 text-sm text-[#5B6762]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#C26D3A] hover:underline">
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex items-center gap-4">
              {image ? (
                <img
                  src={image}
                  alt="Preview"
                  className="h-14 w-14 rounded-2xl border border-[#E5E1D8] object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-dashed border-[#D5CFC2] bg-[#FAF8F4] text-xs font-semibold text-[#5B6762]">
                  Photo
                </div>
              )}
              <label className="btn-outline !py-2 !text-xs cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Upload Avatar"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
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

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#14332A]">
                Phone Number (Optional)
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
                Password (min 8 characters)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="input-field !pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6762] hover:text-[#14332A] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || uploading}
              className="btn-primary w-full !py-3"
            >
              <UserPlus className="h-4 w-4" />
              {loading ? "Creating account..." : "Register as Customer"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E5E1D8]" />
            <span className="text-xs font-medium text-[#5B6762]">OR</span>
            <div className="h-px flex-1 bg-[#E5E1D8]" />
          </div>

          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleSignup}
            className="btn-outline w-full !py-2.5"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.45c-.28 1.49-1.12 2.75-2.38 3.6v2.99h3.85c2.25-2.07 3.57-5.13 3.57-8.8z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.85-2.99c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.27v3.1C3.25 21.31 7.32 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.25 14.28A7.22 7.22 0 0 1 4.87 12c0-.79.14-1.56.38-2.28V6.62H1.27A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l3.98-3.1z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.94 1.19 15.23 0 12 0 7.32 0 3.25 2.69 1.27 6.62l3.98 3.1C6.2 6.87 8.86 4.75 12 4.75z"
              />
            </svg>
            {googleLoading ? "Redirecting..." : "Sign up with Google"}
          </button>
        </div>
      </div>
    </div>
  );
}
