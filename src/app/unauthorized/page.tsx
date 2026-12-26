import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-8 w-8" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.25em] text-rose-600">
        Error 403
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold text-[#14332A]">
        Unauthorized Access
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#5B6762]">
        Your account does not have permission to view this page. If you believe this is a mistake,
        please contact the CaterPro administrator.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to Homepage
        </Link>
        <Link href="/login" className="btn-outline">
          Switch Account
        </Link>
      </div>
    </div>
  );
}
