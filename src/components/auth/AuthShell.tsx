import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export function AuthShell({
  title,
  description,
  asideTitle,
  asideText,
  points,
  children,
}: {
  title: string;
  description: string;
  asideTitle: string;
  asideText: string;
  points: string[];
  children: ReactNode;
}) {
  return (
    <main id="main-content" className="flex-1 bg-slate-50/60">
      <div className="container-page grid max-w-6xl gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:py-12">
        <div className="mx-auto w-full max-w-xl lg:mx-0">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
              {description}
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
            {children}
          </div>
        </div>

        <aside className="relative hidden overflow-hidden rounded-[2rem] bg-brand-950 bg-grid p-8 text-white shadow-lift lg:sticky lg:top-28 lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent-500/20 blur-3xl"
          />
          <div className="relative">
            <Logo variant="light" />
            <h2 className="mt-10 text-balance text-2xl font-semibold leading-snug tracking-tight">
              {asideTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-200">
              {asideText}
            </p>
            <ul className="mt-8 space-y-4">
              {points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm leading-relaxed text-brand-100"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-500/20 text-accent-300">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative mt-10 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-xs leading-relaxed text-brand-200">
            Bu ilk sürümde hesap, ödeme ve randevu sistemleri henüz aktif
            değil. Formlar prototip amaçlıdır ve bilgiler hiçbir yere
            kaydedilmez.
          </p>
        </aside>
      </div>
    </main>
  );
}
