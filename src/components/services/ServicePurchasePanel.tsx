"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Clock, Loader2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { NoticeDialog } from "@/components/ui/NoticeDialog";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { readAttribution, trackEvent } from "@/lib/marketing/client";
import { PaytrCheckoutDialog } from "@/components/payments/PaytrCheckoutDialog";
import type { Service } from "@/lib/types";
import { cn, formatDuration } from "@/lib/utils";

type PurchaseDialog =
  | { kind: "closed" }
  | { kind: "pay"; paymentId: string; amount: number; label: string }
  | { kind: "paytr"; paymentId: string; token: string; label: string }
  | { kind: "done"; label: string }
  | { kind: "failed"; message: string };

export function ServicePurchasePanel({ service }: { service: Service }) {
  const router = useRouter();
  const defaultPackage =
    service.packages.find((pkg) => pkg.popular) ?? service.packages[0];
  const [selectedId, setSelectedId] = useState(defaultPackage?.id ?? "");
  const [dialog, setDialog] = useState<PurchaseDialog>({ kind: "closed" });
  const [pending, setPending] = useState(false);
  const [paying, setPaying] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const selectedPackage =
    service.packages.find((pkg) => pkg.id === selectedId) ?? defaultPackage;

  if (!selectedPackage) return null;

  async function handlePurchase() {
    if (!selectedPackage || pending) return;
    setInlineError(null);
    setPending(true);
    const attribution = readAttribution();
    try {
      const response = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "purchase",
          serviceSlug: service.slug,
          packageId: selectedPackage.id,
          referralCode: attribution?.ref || undefined,
          utmSource: attribution?.source || undefined,
          utmMedium: attribution?.medium || undefined,
          utmCampaign: attribution?.campaign || undefined,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | {
            ok?: boolean;
            paymentId?: string;
            amount?: number;
            mode?: string;
            iframeToken?: string;
            message?: string;
          }
        | null;

      if (response.status === 401) {
        router.push(`/giris?next=${encodeURIComponent(`/hizmet/${service.slug}`)}`);
        return;
      }
      if (!response.ok || !data?.ok || !data.paymentId) {
        setDialog({
          kind: "failed",
          message:
            data?.message ??
            "Ödeme sağlayıcısı şu an kullanılamıyor. Gerçek ödeme sağlayıcısı bağlanana kadar satın alma tamamlanamaz.",
        });
        return;
      }
      void trackEvent("booking_started", {
        expertSlug: service.expertSlug,
        serviceSlug: service.slug,
        category: service.category,
      });
      if (data.mode === "paytr" && data.iframeToken) {
        setDialog({
          kind: "paytr",
          paymentId: data.paymentId,
          token: data.iframeToken,
          label: `${service.title} — ${selectedPackage.name}`,
        });
        return;
      }
      setDialog({
        kind: "pay",
        paymentId: data.paymentId,
        amount: data.amount ?? selectedPackage.price,
        label: `${service.title} — ${selectedPackage.name}`,
      });
    } catch {
      setDialog({ kind: "failed", message: "Sunucuya ulaşılamadı. Lütfen tekrar dene." });
    } finally {
      setPending(false);
    }
  }

  async function completeTestPayment() {
    if (dialog.kind !== "pay" || paying) return;
    setPaying(true);
    try {
      const response = await fetch("/api/payments/test/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: dialog.paymentId }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string }
        | null;
      if (response.ok && data?.ok) {
        setDialog({ kind: "done", label: dialog.label });
      } else {
        setDialog({
          kind: "failed",
          message: data?.message ?? "Ödeme tamamlanamadı. Lütfen tekrar dene.",
        });
      }
    } catch {
      setDialog({ kind: "failed", message: "Sunucuya ulaşılamadı." });
    } finally {
      setPaying(false);
    }
  }

  return (
    <section
      aria-label="Paket seçimi ve satın alma"
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-28"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        Paket seç
      </p>

      <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Paket seçenekleri">
        {service.packages.map((pkg) => {
          const isSelected = pkg.id === selectedPackage.id;
          return (
            <label
              key={pkg.id}
              className={cn(
                "relative flex cursor-pointer flex-col rounded-2xl border p-4 transition-all focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2",
                isSelected
                  ? "border-brand-900 bg-brand-50/50 ring-1 ring-brand-900"
                  : "border-slate-200 hover:border-brand-300"
              )}
            >
              <input
                type="radio"
                name="service-package"
                value={pkg.id}
                checked={isSelected}
                onChange={() => setSelectedId(pkg.id)}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-950">
                    {pkg.name}
                    {pkg.popular ? (
                      <span className="rounded-full bg-accent-100 px-2 py-0.5 text-[11px] font-semibold text-accent-800">
                        Popüler
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                    {pkg.description}
                  </span>
                </span>
                <PriceDisplay amount={pkg.price} size="sm" className="shrink-0 whitespace-nowrap" />
              </span>
              <span className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDuration(pkg.durationMin)} / seans · {pkg.sessions} seans
              </span>
              {isSelected ? (
                <span
                  className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand-900 text-white shadow-sm"
                  aria-hidden="true"
                >
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
            </label>
          );
        })}
      </div>

      <ul className="mt-5 space-y-2 rounded-2xl bg-slate-50/80 p-4">
        {selectedPackage.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-slate-100 pt-5">
        <div>
          <p className="text-xs text-slate-500">Seçili paket · {selectedPackage.name}</p>
          <PriceDisplay amount={selectedPackage.price} size="lg" />
        </div>
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
          {selectedPackage.sessions} seans
        </span>
      </div>

      {inlineError ? (
        <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {inlineError}
        </p>
      ) : null}

      <Button type="button" size="lg" onClick={() => void handlePurchase()} disabled={pending} className="mt-4 w-full">
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        )}
        {pending ? "Hazırlanıyor…" : "Satın al"}
      </Button>

      <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
        Satın almak için giriş yapman gerekir. Ödeme, güvenli ödeme sağlayıcısı
        PayTR&apos;nin sayfasında tamamlanır.
      </p>

      <PaytrCheckoutDialog
        open={dialog.kind === "paytr"}
        token={dialog.kind === "paytr" ? dialog.token : ""}
        onClose={() => {
          setDialog({ kind: "closed" });
          router.refresh();
        }}
      />

      <NoticeDialog
        open={dialog.kind !== "closed" && dialog.kind !== "paytr"}
        onClose={() => setDialog({ kind: "closed" })}
        title={
          dialog.kind === "done"
            ? "Paketin aktifleştirildi"
            : dialog.kind === "pay"
              ? "Test ödeme adımı"
              : "Satın alma tamamlanamadı"
        }
        description={
          dialog.kind === "pay" ? (
            <>
              <strong className="font-medium text-brand-950">{dialog.label}</strong>{" "}
              için ödeme tutarı {dialog.amount.toLocaleString("tr-TR")} ₺. Bu bir{" "}
              <strong className="font-medium text-brand-950">geliştirme testidir</strong>;
              gerçek ödeme alınmaz. Onayladığında sunucu ödemeyi test sağlayıcısı
              üzerinden doğrular ve paketi aktifleştirir.
            </>
          ) : dialog.kind === "done" ? (
            <>
              <strong className="font-medium text-brand-950">{dialog.label}</strong>{" "}
              paketin aktifleştirildi. Kalan seanslarını müşteri panelinden takip
              edebilirsin.
            </>
          ) : dialog.kind === "failed" ? (
            dialog.message
          ) : null
        }
      >
        {dialog.kind === "pay" ? (
          <div className="flex flex-col gap-2">
            <Button type="button" onClick={() => void completeTestPayment()} disabled={paying} className="w-full">
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              Test ödemesini tamamla
            </Button>
            <Button type="button" variant="outline" onClick={() => setDialog({ kind: "closed" })} className="w-full">
              Şimdi değil
            </Button>
          </div>
        ) : dialog.kind === "done" ? (
          <div className="flex flex-col gap-2">
            <Button type="button" onClick={() => router.push("/panelim")} className="w-full">
              Paketlerime git
            </Button>
            <ButtonLink href={`/uzman/${service.expertSlug}`} variant="outline" className="w-full">
              Uzmanın profilini gör
            </ButtonLink>
          </div>
        ) : null}
      </NoticeDialog>
    </section>
  );
}
