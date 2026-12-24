"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  Clock,
  CreditCard,
  Heart,
  HeartOff,
  Info,
  Loader2,
  Package,
  Star,
  UserRound,
  Wallet,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { NoticeDialog } from "@/components/ui/NoticeDialog";
import { RatingStars } from "@/components/ui/RatingStars";
import { PanelNav, type PanelNavItem } from "@/components/panels/PanelNav";
import { PanelSkeleton } from "@/components/panels/PanelSkeleton";
import { FormField, inputClasses, selectClasses } from "@/components/forms/FormField";
import { formatDuration, formatPrice, formatRating, getDateParts } from "@/lib/utils";
import type { AvatarTone } from "@/lib/types";

type TabId = "appointments" | "packages" | "favorites" | "profile" | "notifications";
type AppointmentStatus = "pending_payment" | "confirmed" | "completed" | "cancelled";

interface FavoriteInfo {
  slug: string;
  name: string;
  title: string;
  tone: AvatarTone;
  rating: number;
  reviewCount: number;
  photo: string | null;
}

interface PanelData {
  profile: { name: string; email: string; phone: string; city: string; memberSince: string };
  appointments: {
    id: string;
    expertSlug: string;
    serviceSlug: string;
    serviceTitle: string;
    expertName: string;
    expertTitle: string;
    expertTone: AvatarTone;
    expertPhoto: string | null;
    date: string;
    time: string;
    durationMin: number;
    price: number;
    status: AppointmentStatus;
    reviewed: boolean;
  }[];
  purchases: {
    id: string;
    expertSlug: string;
    serviceSlug: string;
    serviceTitle: string;
    expertName: string;
    expertTitle: string;
    expertTone: AvatarTone;
    expertPhoto: string | null;
    packageName: string;
    totalSessions: number;
    usedSessions: number;
    amount: number;
    status: "pending_payment" | "paid" | "cancelled";
    purchasedAt: string;
    expiresAt: string;
  }[];
  favorites: FavoriteInfo[];
  notifications: { id: string; title: string; body: string; kind: string; read: boolean; date: string }[];
}

const statusMeta: Record<AppointmentStatus, { label: string; tone: BadgeTone }> = {
  pending_payment: { label: "Ödeme bekliyor", tone: "amber" },
  confirmed: { label: "Onaylandı", tone: "green" },
  completed: { label: "Tamamlandı", tone: "navy" },
  cancelled: { label: "İptal edildi", tone: "rose" },
};

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Bell;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-700">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-brand-950">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}

export function CustomerPanel() {
  const router = useRouter();
  const [data, setData] = useState<PanelData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("appointments");
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [draftName, setDraftName] = useState("");
  const [draftPhone, setDraftPhone] = useState("");
  const [draftCity, setDraftCity] = useState("");
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profilePending, setProfilePending] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<PanelData["appointments"][number] | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewPending, setReviewPending] = useState(false);

  type PanelResponse = { ok?: boolean; message?: string } & Partial<PanelData>;

  const applyPanel = useCallback((json: PanelResponse) => {
    if (!json.ok || !json.profile) {
      setLoadError(json.message ?? "Panel verileri yüklenemedi.");
      return;
    }
    setData({
      profile: json.profile,
      appointments: json.appointments ?? [],
      purchases: json.purchases ?? [],
      favorites: json.favorites ?? [],
      notifications: json.notifications ?? [],
    });
    setDraftName(json.profile.name);
    setDraftPhone(json.profile.phone);
    setDraftCity(json.profile.city);
  }, []);

  const loadPanel = useCallback(async () => {
    setLoadError(null);
    try {
      const response = await fetch("/api/me/panel", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/giris?next=/panelim");
        return;
      }
      const json = (await response.json().catch(() => null)) as PanelResponse | null;
      if (!response.ok || !json) {
        setLoadError(json?.message ?? "Panel verileri yüklenemedi.");
        return;
      }
      applyPanel(json);
    } catch {
      setLoadError("Sunucuya ulaşılamadı. Lütfen tekrar dene.");
    }
  }, [router, applyPanel]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/me/panel", { cache: "no-store" })
      .then(async (response) => {
        if (cancelled) return null;
        if (response.status === 401) {
          router.replace("/giris?next=/panelim");
          return null;
        }
        const json = (await response.json().catch(() => null)) as PanelResponse | null;
        return response.ok && json ? json : ({ ok: false, message: json?.message } as PanelResponse);
      })
      .then((json) => {
        if (!cancelled && json) applyPanel(json);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Sunucuya ulaşılamadı. Lütfen tekrar dene.");
      });
    return () => {
      cancelled = true;
    };
  }, [router, applyPanel]);

  if (!data) {
    if (loadError) {
      return (
        <main id="main-content" className="flex-1 bg-slate-50/60">
          <div className="container-page py-16">
            <EmptyState
              icon={Info}
              title="Panel yüklenemedi"
              description={loadError}
              action={
                <Button type="button" size="sm" onClick={() => void loadPanel()}>
                  Tekrar dene
                </Button>
              }
            />
          </div>
        </main>
      );
    }
    return <PanelSkeleton label="Müşteri paneli yükleniyor…" />;
  }

  const upcoming = data.appointments.filter((item) => item.status === "confirmed" || item.status === "pending_payment");
  const history = data.appointments.filter((item) => item.status === "completed" || item.status === "cancelled");
  const activePackages = data.purchases.filter((item) => item.status === "paid");
  const unreadCount = data.notifications.filter((item) => !item.read).length;

  const navItems: PanelNavItem[] = [
    { id: "appointments", label: "Randevularım", icon: CalendarDays, badge: upcoming.length },
    { id: "packages", label: "Paketlerim", icon: Package, badge: activePackages.length },
    { id: "favorites", label: "Favorilerim", icon: Heart, badge: data.favorites.length },
    { id: "profile", label: "Profilim", icon: UserRound },
    { id: "notifications", label: "Bildirimlerim", icon: Bell, badge: unreadCount > 0 ? unreadCount : undefined },
  ];

  async function completePayment(appointmentId: string, paymentId?: string) {
    setActionError(null);
    setBusyId(appointmentId);
    try {
      let id = paymentId;
      if (!id) {
        const checkout = await fetch("/api/payments/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind: "appointment", appointmentId }),
        });
        const checkoutData = (await checkout.json().catch(() => null)) as
          | { ok?: boolean; paymentId?: string; message?: string }
          | null;
        if (!checkout.ok || !checkoutData?.ok || !checkoutData.paymentId) {
          setActionError(checkoutData?.message ?? "Ödeme başlatılamadı.");
          return;
        }
        id = checkoutData.paymentId;
      }
      const complete = await fetch("/api/payments/test/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: id }),
      });
      const completeData = (await complete.json().catch(() => null)) as
        | { ok?: boolean; message?: string }
        | null;
      if (!complete.ok || !completeData?.ok) {
        setActionError(completeData?.message ?? "Ödeme tamamlanamadı.");
        return;
      }
      await loadPanel();
    } catch {
      setActionError("Sunucuya ulaşılamadı.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeFavorite(slug: string) {
    setActionError(null);
    setBusyId(slug);
    try {
      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expertSlug: slug }),
      });
      if (response.ok) await loadPanel();
    } catch {
      setActionError("Favori güncellenemedi.");
    } finally {
      setBusyId(null);
    }
  }

  async function markRead(id: string | "all") {
    try {
      const response = await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id === "all" ? { all: true } : { id }),
      });
      if (response.ok) await loadPanel();
    } catch {
      /* yoksay */
    }
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage(null);
    setProfileErrors({});
    setProfilePending(true);
    try {
      const response = await fetch("/api/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: draftName, phone: draftPhone, city: draftCity }),
      });
      const json = (await response.json().catch(() => null)) as
        | { ok?: boolean; errors?: Record<string, string>; message?: string }
        | null;
      if (!response.ok || !json?.ok) {
        setProfileErrors(json?.errors ?? {});
        if (!json?.errors) setProfileMessage(json?.message ?? "Profil güncellenemedi.");
        return;
      }
      setProfileMessage("Profilin güncellendi.");
      await loadPanel();
    } catch {
      setProfileMessage("Sunucuya ulaşılamadı.");
    } finally {
      setProfilePending(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewTarget || reviewPending) return;
    setReviewError(null);
    setReviewPending(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId: reviewTarget.id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const json = (await response.json().catch(() => null)) as
        | { ok?: boolean; message?: string }
        | null;
      if (!response.ok || !json?.ok) {
        setReviewError(json?.message ?? "Yorum kaydedilemedi.");
        return;
      }
      setReviewTarget(null);
      setReviewComment("");
      setReviewRating(5);
      await loadPanel();
    } catch {
      setReviewError("Sunucuya ulaşılamadı.");
    } finally {
      setReviewPending(false);
    }
  }

  const renderAppointment = (appointment: PanelData["appointments"][number]) => {
    const expertName = appointment.expertName;
    const serviceTitle = appointment.serviceTitle;
    const date = getDateParts(appointment.date);
    const status = statusMeta[appointment.status];
    return (
      <li key={appointment.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 p-4 sm:flex-row sm:items-center">
        <div className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-brand-50 py-2 text-center">
          <span className="text-xl font-semibold leading-none text-brand-900">{date.day}</span>
          <span className="mt-1 text-[11px] font-medium uppercase tracking-wide text-brand-700">{date.month}</span>
        </div>
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Avatar
            name={expertName}
            tone={appointment.expertTone}
            size="md"
            src={appointment.expertPhoto ?? undefined}
            className="hidden sm:inline-flex"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-brand-950">
              <Link href={`/hizmet/${appointment.serviceSlug}`} className="rounded hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">
                {serviceTitle}
              </Link>
            </p>
            <p className="mt-0.5 text-sm text-slate-600">
              <Link href={`/uzman/${appointment.expertSlug}`} className="hover:underline">{expertName}</Link>
              {appointment.expertTitle ? ` · ${appointment.expertTitle}` : ""}
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {appointment.time} · {formatDuration(appointment.durationMin)}
              </span>
            </p>
          </div>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex items-center gap-3">
            <Badge tone={status.tone}>{status.label}</Badge>
            <span className="text-sm font-semibold text-brand-950">{formatPrice(appointment.price)}</span>
          </div>
          {appointment.status === "pending_payment" ? (
            <Button
              type="button"
              size="sm"
              disabled={busyId === appointment.id}
              onClick={() => void completePayment(appointment.id)}
            >
              {busyId === appointment.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Test ödemesini tamamla
            </Button>
          ) : null}
          {appointment.status === "completed" ? (
            appointment.reviewed ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-700">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Değerlendirildi
              </span>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setReviewTarget(appointment);
                  setReviewRating(5);
                  setReviewComment("");
                  setReviewError(null);
                }}
              >
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                Değerlendir
              </Button>
            )
          ) : null}
        </div>
      </li>
    );
  };

  return (
    <main id="main-content" className="flex-1 bg-slate-50/60">
      <div className="container-page py-8 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-xs font-medium text-accent-800">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              Müşteri paneli
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">
              Merhaba, {data.profile.name.split(" ")[0]}.
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-[15px]">
              Randevularını, paketlerini ve favori uzmanlarını buradan takip et.
            </p>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-slate-500">
            Ödeme adımı geliştirme ortamında <strong>test modundadır</strong>; gerçek
            para hareket etmez. Gerçek ödeme sağlayıcısı bağlanana kadar kart
            bilgisi istenmez.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard icon={CalendarDays} label="Yaklaşan randevu" value={upcoming.length} hint="Onaylı ve ödeme bekleyen" />
          <StatCard icon={Package} label="Aktif paket" value={activePackages.length} hint="Kalan seanslı paketler" />
          <StatCard icon={Heart} label="Favori uzman" value={data.favorites.length} hint="Kaydedilen uzmanlar" />
          <StatCard icon={Bell} label="Okunmamış bildirim" value={unreadCount} hint={`Toplam ${data.notifications.length} bildirim`} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            <PanelNav items={navItems} active={tab} onChange={(id) => setTab(id as TabId)} ariaLabel="Müşteri paneli menüsü" />
          </div>

          <section className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:p-7">
            {actionError ? (
              <p role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {actionError}
              </p>
            ) : null}

            {tab === "appointments" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Randevularım</h2>
                <p className="mt-1 text-sm text-slate-500">Yaklaşan ve geçmiş randevuların.</p>
                {data.appointments.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={CalendarDays}
                      title="Henüz randevun yok"
                      description="Bir uzmanın profilinden uygun bir saat seçerek randevu oluşturabilirsin."
                      action={<ButtonLink href="/uzmanlar" size="sm">Uzmanları keşfet</ButtonLink>}
                    />
                  </div>
                ) : (
                  <div className="mt-6 space-y-8">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Yaklaşan</h3>
                      {upcoming.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">Yaklaşan randevun yok.</p>
                      ) : (
                        <ul className="mt-3 space-y-3">{upcoming.map(renderAppointment)}</ul>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Geçmiş</h3>
                      {history.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">Geçmiş randevun yok.</p>
                      ) : (
                        <ul className="mt-3 space-y-3">{history.map(renderAppointment)}</ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {tab === "packages" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Satın aldığım paketler</h2>
                <p className="mt-1 text-sm text-slate-500">Kalan seanslarını takip et.</p>
                {data.purchases.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={Package}
                      title="Henüz bir paketin yok"
                      description="Uzmanların çok seanslı paketlerini inceleyerek başlayabilirsin."
                      action={<ButtonLink href="/uzmanlar" size="sm">Hizmetlere göz at</ButtonLink>}
                    />
                  </div>
                ) : (
                  <ul className="mt-6 space-y-4">
                    {data.purchases.map((pkg) => {
                      const remaining = pkg.totalSessions - pkg.usedSessions;
                      const percent = Math.round((pkg.usedSessions / pkg.totalSessions) * 100);
                      return (
                        <li key={pkg.id} className="rounded-2xl border border-slate-200/80 p-5">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-brand-950">
                                {pkg.serviceTitle} · {pkg.packageName}
                              </p>
                              <div className="mt-2 flex items-center gap-2">
                                <Avatar
                                  name={pkg.expertName}
                                  tone={pkg.expertTone}
                                  size="sm"
                                  src={pkg.expertPhoto ?? undefined}
                                />
                                <span className="text-sm text-slate-600">{pkg.expertName}</span>
                              </div>
                            </div>
                            <Badge tone={pkg.status === "paid" ? "green" : pkg.status === "pending_payment" ? "amber" : "slate"}>
                              {pkg.status === "paid" ? "Aktif" : pkg.status === "pending_payment" ? "Ödeme bekliyor" : "İptal"}
                            </Badge>
                          </div>
                          {pkg.status === "paid" ? (
                            <div className="mt-4">
                              <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                                <span>{pkg.usedSessions} / {pkg.totalSessions} seans kullanıldı</span>
                                <span className="font-medium text-brand-900">{remaining} seans kaldı</span>
                              </div>
                              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={pkg.totalSessions} aria-valuenow={pkg.usedSessions}>
                                <div className="h-full rounded-full bg-accent-500 transition-all" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          ) : null}
                          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                            <p>
                              Satın alma: {getDateParts(pkg.purchasedAt).full} · Geçerlilik: {getDateParts(pkg.expiresAt).full} · {formatPrice(pkg.amount)}
                            </p>
                            <Link href={`/hizmet/${pkg.serviceSlug}`} className="inline-flex items-center gap-1 rounded text-sm font-medium text-brand-800 hover:text-brand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">
                              Hizmeti gör
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : null}

            {tab === "favorites" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Favorilerim</h2>
                <p className="mt-1 text-sm text-slate-500">Kaydettiğin uzmanlar.</p>
                {data.favorites.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={Heart}
                      title="Henüz favori uzmanın yok"
                      description="Beğendiğin uzmanları profillerinden favorilere ekleyebilirsin."
                      action={<ButtonLink href="/uzmanlar" size="sm">Uzmanları keşfet</ButtonLink>}
                    />
                  </div>
                ) : (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {data.favorites.map((expert) => (
                      <article key={expert.slug} className="flex h-full flex-col rounded-2xl border border-slate-200/80 p-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={expert.name} tone={expert.tone} size="md" src={expert.photo ?? undefined} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-brand-950">{expert.name}</p>
                            <p className="truncate text-xs text-slate-500">{expert.title}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          {expert.rating > 0 ? (
                            <>
                              <RatingStars rating={expert.rating} size="xs" />
                              <span className="font-medium text-brand-950">{formatRating(expert.rating)}</span>
                              <span>({expert.reviewCount})</span>
                            </>
                          ) : (
                            <span>Henüz değerlendirme yok</span>
                          )}
                        </div>
                        <div className="mt-4 flex items-center gap-2 pt-1">
                          <ButtonLink href={`/uzman/${expert.slug}`} variant="primary" size="sm" className="flex-1">
                            Profili incele
                          </ButtonLink>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyId === expert.slug}
                            onClick={() => void removeFavorite(expert.slug)}
                            aria-label={`${expert.name} favorilerden çıkar`}
                            title="Favoriden çıkar"
                          >
                            <HeartOff className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {tab === "profile" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Profilim</h2>
                <p className="mt-1 text-sm text-slate-500">Hesap bilgilerini görüntüle ve güncelle.</p>
                {profileMessage ? (
                  <div role="status" className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50/70 p-4 text-sm text-accent-800">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {profileMessage}
                  </div>
                ) : null}
                <form onSubmit={handleProfileSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
                  <FormField id="customer-name" label="Ad soyad" error={profileErrors.name} required>
                    <input id="customer-name" type="text" value={draftName} onChange={(e) => setDraftName(e.target.value)} aria-invalid={profileErrors.name ? "true" : undefined} className={inputClasses} />
                  </FormField>
                  <FormField id="customer-email" label="E-posta">
                    <input id="customer-email" type="email" value={data.profile.email} readOnly disabled className={`${inputClasses} bg-slate-50 text-slate-500`} />
                  </FormField>
                  <FormField id="customer-phone" label="Telefon" error={profileErrors.phone}>
                    <input id="customer-phone" type="tel" value={draftPhone} onChange={(e) => setDraftPhone(e.target.value)} aria-invalid={profileErrors.phone ? "true" : undefined} className={inputClasses} />
                  </FormField>
                  <FormField id="customer-city" label="Şehir">
                    <select id="customer-city" value={draftCity} onChange={(e) => setDraftCity(e.target.value)} className={selectClasses}>
                      <option value="">Seçilmedi</option>
                      {["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Diğer"].map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </FormField>
                  <div className="sm:col-span-2">
                    <Button type="submit" size="md" disabled={profilePending}>
                      {profilePending ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
                    </Button>
                  </div>
                </form>
              </div>
            ) : null}

            {tab === "notifications" ? (
              <div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight text-brand-950">Bildirimlerim</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {unreadCount > 0 ? `${unreadCount} okunmamış bildirimin var.` : "Tüm bildirimler okundu."}
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => void markRead("all")} disabled={unreadCount === 0}>
                    Tümünü okundu işaretle
                  </Button>
                </div>
                {data.notifications.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState icon={Bell} title="Henüz bildirimin yok" description="Randevu ve paket hareketlerinde burada bilgilendirileceksin." />
                  </div>
                ) : (
                  <ul className="mt-6 space-y-3">
                    {data.notifications.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (!item.read) void markRead(item.id);
                          }}
                          className={
                            item.read
                              ? "flex w-full cursor-default items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 text-left"
                              : "flex w-full items-start gap-3.5 rounded-2xl border border-brand-100 bg-brand-50/40 p-4 text-left transition-colors hover:border-brand-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                          }
                        >
                          <span className={item.read ? "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500" : "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-800 shadow-card"}>
                            <Bell className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-3">
                              <span className={item.read ? "text-sm font-medium text-slate-700" : "text-sm font-semibold text-brand-950"}>{item.title}</span>
                              {!item.read ? <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent-500" aria-label="Okunmadı" /> : null}
                            </span>
                            <span className="mt-1 block text-sm leading-relaxed text-slate-600">{item.body}</span>
                            <span className="mt-2 block text-xs text-slate-400">
                              {getDateParts(item.date).full}
                              {!item.read ? " · Okundu işaretlemek için tıkla" : ""}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </section>
        </div>
      </div>

      <NoticeDialog
        open={reviewTarget !== null}
        onClose={() => setReviewTarget(null)}
        title="Görüşmeni değerlendir"
        description={
          reviewTarget
            ? `${reviewTarget.serviceTitle} deneyimini diğer kullanıcılarla paylaş.`
            : null
        }
      >
        <form onSubmit={submitReview} noValidate className="space-y-4">
          {reviewError ? (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{reviewError}</p>
          ) : null}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-brand-950">Puan</legend>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setReviewRating(value)}
                  aria-label={`${value} yıldız`}
                  aria-pressed={reviewRating === value}
                  className="rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <Star
                    className={
                      value <= reviewRating
                        ? "h-7 w-7 fill-amber-400 text-amber-400"
                        : "h-7 w-7 text-slate-300"
                    }
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </fieldset>
          <FormField id="review-comment" label="Yorumun" hint="En az 10 karakter" required>
            <textarea
              id="review-comment"
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              rows={4}
              maxLength={1000}
              aria-describedby="review-comment-hint"
              className={`${inputClasses} h-auto min-h-28 py-3`}
              placeholder="Deneyimini kısaca anlat…"
            />
          </FormField>
          <Button type="submit" className="w-full" disabled={reviewPending}>
            {reviewPending ? "Gönderiliyor…" : "Yorumu gönder"}
          </Button>
        </form>
      </NoticeDialog>
    </main>
  );
}
