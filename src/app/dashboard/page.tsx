"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/utils";
import { PageLoader } from "@/components/ui-primitives";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    const role = (session.user as { role?: string } | undefined)?.role;
    router.replace(getDashboardPath(role));
  }, [isPending, session, router]);

  return <PageLoader label="Opening your dashboard..." />;
}
