"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Info,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NoticeDialog } from "@/components/ui/NoticeDialog";
import { PaytrCheckoutDialog } from "@/components/payments/PaytrCheckoutDialog";
import { readAttribution, trackEvent } from "@/lib/marketing/client";
import { cn, formatPrice } from "@/lib/utils";

interface Slot {
  time: string;
  available: boolean;
}
interface Day {
  date: string;
  weekday: string;
  label: string;
  slots: Slot[];
}

interface ServiceOption {
  slug: string;
  title: string;
  price: number;
}

type DialogStage =
  | { kind: "closed" }
  | { kind: "pay"; appointmentId: string; paymentId: string; amount: number; summary: string }
  | { kind: "paytr"; appointmentId: string; paymentId: string; token: string; summary: string }
  | { kind: "done"; summary: string }
  | { kind: "unavailable"; message: string }
  | { kind: "failed"; message: string };

export function AvailabilityBooking({
  expertName,
  expertSlug,
  category,
  services,
}: {
  expertName: string;
  expertSlug: string;
  category: string;
  services: ServiceOption[];
}) {
  const router = useRouter();
  const [days, setDays] = useState<Day[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? "");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [dialog, setDialog] = useState<DialogStage>({ kind: "closed" });
  const [paying, setPaying] = useState(false);

  const loadAvailability = useCallback(async () => {
    setLoadError(null);
    try {
      const response = await fetch(`/api/availability?expert=${encodeURIComponent(expertSlug)}`, {
        cache: "no-store",
      });
      const data = (await response.json()) as { ok?: boolean; days?: Day[] };
      if (!response.ok || !data.ok) throw new Error("availability_failed");
      setDays(data.days ?? []);
      setSelectedDate((current) =>
        data.days?.some((day) => day.date === current) ? current : data.days?.[0]?.date ?? ""
      );
    } catch {
      setLoadError("Müsaitlik takvimi yüklenemedi. Lütfen tekrar dene.");
    } finally {
      setLoading(false);
    }
  }, [expertSlug]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/availability?expert=${encodeURIComponent(expertSlug)}`, { cache: "no-store" })
      .then((response) => response.json().then((data: { ok?: boolean; days?: Day[] }) => ({ response, data })))
      .then(({ response, data }) => {
        if (cancelled) return;
        if (!response.ok || !data.ok) throw new Error("availability_failed");
        const list = data.days ?? [];
        setDays(list);
        setSelectedDate(list[0]?.date ?? "");
      })
      .catch(() => {
        if (!cancelled) setLoadError("Müsaitlik takvimi yüklenemedi. Lütfen tekrar dene.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [expertSlug]);

  const activeDay = days.find((day) => day.date === selectedDate);
  const selectedService = services.find((item) => item.slug === serviceSlug);

  function pickDay(date: string) {
    setSelectedDate(date);
    setSelectedTime(null);
    setError(null);
  }

  async function handleBooking() {
    if (!selectedTime || !activeDay || !selectedService || pending) return;
    setError(null);
    setPending(true);
    const attribution = readAttribution();
    const summary = `${selectedService.title} · ${activeDay.weekday} ${activeDay.label} (${activeDay.date}), ${selectedTime}`;
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertSlug,
          serviceSlug,
          date: activeDay.date,
          time: selectedTime,
          referralCode: attribution?.ref || undefined,
          utmSource: attribution?.source || undefined,
          utmMedium: attribution?.medium || undefined,
          utmCampaign: attribution?.campaign || undefined,
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; appointmentId?: string; message?: string; error?: string }
        | null;

      if (response.status === 401) {
        router.push(`/giris?next=${encodeURIComponent(`/uzman/${expertSlug}`)}`);
        return;
      }
      if (!response.ok || !data?.ok || !data.appointmentId) {
        setError(data?.message ?? "Randevu oluşturulamadı. Lütfen tekrar dene.");
        return;
      }

      void trackEvent("booking_started", {
        expertSlug,
        serviceSlug,
        category,
      });

      const checkout = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "appointment", appointmentId: data.appointmentId }),
      });
      const checkoutData = (await checkout.json().catch(() => null)) as
        | {
            ok?: boolean;
            paymentId?: string;
            amount?: number;
            mode?: string;
            iframeToken?: string;
            message?: string;
          }
        | null;

      if (checkout.status === 401) {
        router.push(`/giris?next=${encodeURIComponent(`/uzman/${expertSlug}`)}`);
        return;
      }
      if (!checkout.ok || !checkoutData?.ok || !checkoutData.paymentId) {
        setDialog({
          kind: "unavailable",
          message:
            checkoutData?.message ??
            "Randevun oluşturuldu ancak ödeme sağlayıcısı şu an kullanılamıyor. Panelinden daha sonra tamamlayabilirsin.",
        });
        void loadAvailability();
        return;
      }

      if (checkoutData.mode === "paytr" && checkoutData.iframeToken) {
        setDialog({
          kind: "paytr",
          appointmentId: data.appointmentId,
          paymentId: checkoutData.paymentId,
          token: checkoutData.iframeToken,
          summary,
        });
        void loadAvailability();
        return;
      }
      setDialog({
        kind: "pay",
        appointmentId: data.appointmentId,
        paymentId: checkoutData.paymentId,
        amount: checkoutData.amount ?? selectedService.price,
        summary,
      });
      void loadAvailability();
    } catch {
      setError("Sunucuya ulaşılamadı. Lütfen tekrar dene.");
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
        setDialog({ kind: "done", summary: dialog.summary });
      } else {
        setDialog({
          kind: "failed",
          message: data?.message ?? "Ödeme tamamlanamadı. Lütfen panelinden tekrar dene.",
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
      id="musaitlik"
      aria-labelledby="musaitlik-baslik"
      className="scroll-mt-28 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6"
    >
      <h2 id="musaitlik-baslik" className="flex items-center gap-2 text-lg font-semibold tracking-tight text-brand-950">
        <CalendarDays className="h-5 w-5 text-brand-700" aria-hidden="true" />
        Müsaitlik
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        Gerçek müsaitlik takvimi. Randevu oluşturmak için giriş yapman gerekir.
      </p>

      {services.length > 1 ? (
        <div className="mt-4">
          <label htmlFor="booking-service" className="mb-1.5 block text-xs font-medium text-slate-600">
            Hizmet
          </label>
          <select
            id="booking-service"
            value={serviceSlug}
            onChange={(event) => {
              setServiceSlug(event.target.value);
              setSelectedTime(null);
            }}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-brand-950 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
          >
            {services.map((service) => (
              <option key={service.slug} value={service.slug}>
                {service.title} — {formatPrice(service.price)}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {loading ? (
        <p className="mt-5 flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Müsait saatler yükleniyor…
        </p>
      ) : loadError ? (
        <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <p>{loadError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => {
              setLoading(true);
              void loadAvailability();
            }}
          >
            Tekrar dene
          </Button>
        </div>
      ) : days.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
          Bu uzmanın önümüzdeki günlerde müsait saati görünmüyor.
        </p>
      ) : (
        <>
          <div className="hide-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Tarih seç">
            {days.map((day) => {
              const isActive = day.date === selectedDate;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => pickDay(day.date)}
                  aria-pressed={isActive}
                  className={cn(
                    "flex shrink-0 flex-col items-center rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                    isActive
                      ? "border-brand-900 bg-brand-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-900"
                  )}
                >
                  <span>{day.label}</span>
                  <span className={cn("text-[11px] font-normal", isActive ? "text-brand-200" : "text-slate-400")}>
                    {day.weekday}
                  </span>
                </button>
              );
            })}
          </div>

          {activeDay ? (
            <>
              <p className="mt-4 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em] text-slate-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {activeDay.weekday} · {activeDay.label} saatleri
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {activeDay.slots.map((slot) => {
                  const isSelected = selectedTime === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => {
                        setSelectedTime(slot.time);
                        setError(null);
                      }}
                      aria-pressed={isSelected}
                      aria-label={`${slot.time}${slot.available ? "" : " (dolu)"}`}
                      className={cn(
                        "h-10 rounded-xl border text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                        !slot.available && "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through",
                        slot.available && !isSelected && "border-slate-200 bg-white text-brand-900 hover:border-brand-400 hover:bg-brand-50",
                        isSelected && "border-accent-600 bg-accent-600 text-white shadow-sm"
                      )}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </>
      )}

      <div className="mt-5 border-t border-slate-100 pt-5">
        {selectedTime && activeDay ? (
          <p className="mb-3 rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm text-brand-900">
            Seçilen saat:{" "}
            <span className="font-semibold">
              {activeDay.weekday}, {activeDay.label} · {selectedTime}
            </span>
          </p>
        ) : (
          <p className="mb-3 text-sm text-slate-500">Randevu için uygun bir tarih ve saat seç.</p>
        )}

        {error ? (
          <p role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <Button
          type="button"
          size="md"
          disabled={!selectedTime || !selectedService || pending}
          onClick={() => void handleBooking()}
          className="w-full"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          )}
          {pending ? "Oluşturuluyor…" : "Randevu oluştur"}
        </Button>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-400">
          Ödeme, güvenli ödeme sağlayıcısı PayTR&apos;nin sayfasında tamamlanır.
        </p>
      </div>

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
            ? "Randevun onaylandı"
            : dialog.kind === "pay"
              ? "Test ödeme adımı"
              : "Ödeme tamamlanamadı"
        }
        description={
          dialog.kind === "pay" ? (
            <>
              <strong className="font-medium text-brand-950">{dialog.summary}</strong>{" "}
              için randevun ödeme bekliyor. Tutar: {formatPrice(dialog.amount)}.
              {" "}Bu bir <strong className="font-medium text-brand-950">geliştirme testidir</strong>;
              gerçek ödeme alınmaz. Onayladığında sunucu ödemeyi test sağlayıcısı
              üzerinden doğrular ve randevunu onaylar.
            </>
          ) : dialog.kind === "done" ? (
            <>
              <strong className="font-medium text-brand-950">{dialog.summary}</strong>{" "}
              randevun onaylandı. Randevularını müşteri panelinden takip edebilirsin.
            </>
          ) : dialog.kind === "unavailable" || dialog.kind === "failed" ? (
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
              Randevularıma git
            </Button>
            <Button type="button" variant="outline" onClick={() => setDialog({ kind: "closed" })} className="w-full">
              Kapat
            </Button>
          </div>
        ) : dialog.kind === "unavailable" || dialog.kind === "failed" ? (
          <div className="flex items-start gap-2 rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {expertName} için randevu kaydın oluşturuldu. Ödeme sağlayıcısı
            kullanılabilir olduğunda müşteri panelinden tamamlayabilirsin.
          </div>
        ) : null}
      </NoticeDialog>
    </section>
  );
}
