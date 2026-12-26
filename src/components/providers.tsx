"use client";

import { Toaster } from "sonner";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: {
            borderRadius: "12px",
            border: "1px solid #e5e1d8",
            fontFamily: "var(--font-sans)",
          },
        }}
      />
    </>
  );
}
