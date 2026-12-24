"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CircleAlert, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="flex flex-1 items-center bg-slate-50/60">
      <div className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-card sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
            <CircleAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-brand-950">
            Bir şeyler ters gitti
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            Sayfa yüklenirken beklenmeyen bir hata oluştu. Tekrar denemek
            isteyebilir ya da ana sayfaya dönebilirsin.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button type="button" onClick={reset} size="md">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Tekrar dene
            </Button>
            <Link
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium text-brand-900 underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              Ana sayfaya dön
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
