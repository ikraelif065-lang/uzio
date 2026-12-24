"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  CalendarClock,
  CalendarDays,
  Check,
  Info,
  LayoutDashboard,
  ListChecks,
  Loader2,
  Store,
  TrendingUp,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelNav, type PanelNavItem } from "@/components/panels/PanelNav";
import { PanelSkeleton } from "@/components/panels/PanelSkeleton";
import { ExpertServicesManager, type PanelService } from "@/components/panels/ExpertServicesManager";
import { ExpertCalendarEditor, type EditableSchedule } from "@/components/panels/ExpertCalendarEditor";
import { ExpertPhotoUpload } from "@/components/panels/ExpertPhotoUpload";
import { FormField, inputClasses, selectClasses, textareaClasses } from "@/components/forms/FormField";
import { categories } from "@/lib/data/categories";
import { formatPrice } from "@/lib/utils";

type TabId = "overview" | "store" | "services" | "appointments" | "calendar" | "earnings" | "profile";
type AptStatus = "pending_payment" | "confirmed" | "completed" | "cancelled";

interface PanelData {
  profile: {
    name: string;
    email: string;
    title: string;
    bio: string;
    location: string;
    category: string;
    school: string;
    verified: boolean;
    slug: string;
    tone: "navy" | "emerald" | "amber" | "rose" | "sky" | "violet";
    photo: string | null;
    experienceYears: number;
    createdAt: string;
  };
  services: PanelService[];
  appointments: { id: string; customerName: string; serviceSlug: string; date: string; time: string; price: number; status: AptStatus }[];
  weekly: { day: string; value: number }[];
  stats: { monthlyGross: number; commission: number; net: number; completedCount: number; upcomingCount: number };
  schedule: EditableSchedule;
  notifications: { id: string; title: string; body: string; kind: string; read: boolean; date: string }[];
}

const statusMeta: Record<AptStatus, { label: string; tone: BadgeTone }> = {
  pending_payment: { label: "Ödeme bekliyor", tone: "amber" },
  confirmed: { label: "Onaylandı", tone: "green" },
  completed: { label: "Tamamlandı", tone: "navy" },
  cancelled: { label: "İptal edildi", tone: "rose" },
};

function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: string | number; hint?: string }) {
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

export function ExpertPanel() {
  const router = useRouter();
  const [data, setData] = useState<PanelData | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftBio, setDraftBio] = useState("");
  const [draftLocation, setDraftLocation] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profilePending, setProfilePending] = useState(false);

  type PanelResponse = { ok?: boolean; message?: string } & Partial<PanelData>;

  const applyPanel = useCallback((json: PanelResponse) => {
    if (!json.ok || !json.profile) {
      setLoadError(json.message ?? "Panel verileri yüklenemedi.");
      return;
    }
    setData({
      profile: json.profile,
      services: json.services ?? [],
      appointments: json.appointments ?? [],
      weekly: json.weekly ?? [],
      stats: json.stats ?? { monthlyGross: 0, commission: 0, net: 0, completedCount: 0, upcomingCount: 0 },
      schedule: json.schedule ?? { editable: false, days: [] },
      notifications: json.notifications ?? [],
    });
    setDraftTitle(json.profile.title);
    setDraftBio(json.profile.bio);
    setDraftLocation(json.profile.location);
    setDraftCategory(json.profile.category);
  }, []);

  const loadPanel = useCallback(async () => {
    setLoadError(null);
    try {
      const response = await fetch("/api/expert/panel", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/giris?next=/uzman-paneli");
        return;
      }
      if (response.status === 403) {
        setForbidden(true);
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
    fetch("/api/expert/panel", { cache: "no-store" })
      .then(async (response) => {
        if (cancelled) return null;
        if (response.status === 401) {
          router.replace("/giris?next=/uzman-paneli");
          return null;
        }
        if (response.status === 403) {
          setForbidden(true);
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

  if (forbidden) {
    return (
      <main id="main-content" className="flex-1 bg-slate-50/60">
        <div className="container-page py-16">
          <EmptyState
            icon={Store}
            title="Bu panel uzman hesapları içindir"
            description="Şu an müşteri hesabıyla giriş yapmışsın. Uzman panelini görmek için uzman hesabıyla giriş yap ya da müşteri panelini kullan."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href="/panelim" size="sm">Müşteri paneline git</ButtonLink>
                <ButtonLink href="/kayit?rol=uzman" size="sm" variant="outline">Uzman ol</ButtonLink>
              </div>
            }
          />
        </div>
      </main>
    );
  }

  if (!data) {
    if (loadError) {
      return (
        <main id="main-content" className="flex-1 bg-slate-50/60">
          <div className="container-page py-16">
            <EmptyState
              icon={Info}
              title="Panel yüklenemedi"
              description={loadError}
              action={<Button type="button" size="sm" onClick={() => void loadPanel()}>Tekrar dene</Button>}
            />
          </div>
        </main>
      );
    }
    return <PanelSkeleton label="Uzman paneli yükleniyor…" />;
  }

  const { profile, stats, appointments, services, weekly } = data;
  const upcoming = appointments.filter((item) => item.status === "confirmed" || item.status === "pending_payment");
  const unread = data.notifications.filter((item) => !item.read).length;
  const maxWeekly = Math.max(...weekly.map((item) => item.value), 1);
  const weeklyTotal = weekly.reduce((sum, item) => sum + item.value, 0);

  const navItems: PanelNavItem[] = [
    { id: "overview", label: "Genel bakış", icon: LayoutDashboard },
    { id: "store", label: "Mağazam", icon: Store },
    { id: "services", label: "Hizmetlerim", icon: ListChecks, badge: services.length },
    { id: "appointments", label: "Randevularım", icon: CalendarDays, badge: upcoming.length },
    { id: "calendar", label: "Takvimim", icon: CalendarClock },
    { id: "earnings", label: "Kazançlarım", icon: Wallet },
    { id: "profile", label: "Profilim", icon: UserRound },
  ];

  async function completeAppointment(id: string) {
    setActionError(null);
    setBusyId(id);
    try {
      const response = await fetch(`/api/expert/appointments/${id}/complete`, { method: "POST" });
      const json = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!response.ok || !json?.ok) {
        setActionError(json?.message ?? "Randevu tamamlanamadı.");
        return;
      }
      await loadPanel();
    } catch {
      setActionError("Sunucuya ulaşılamadı.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfilePending(true);
    setProfileMessage(null);
    setProfileErrors({});
    try {
      const response = await fetch("/api/expert/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: draftTitle, bio: draftBio, location: draftLocation, category: draftCategory }),
      });
      const json = (await response.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string>; message?: string } | null;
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

  const cardClass = "min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:p-7";

  return (
    <main id="main-content" className="flex-1 bg-slate-50/60">
      <div className="container-page py-8 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-accent-200 bg-accent-50 px-3 py-1 text-xs font-medium text-accent-800">
              <Store className="h-3.5 w-3.5" aria-hidden="true" />
              Uzman paneli
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">Uzman paneli</h1>
            <p className="mt-1.5 text-sm text-slate-600 sm:text-[15px]">
              Merhaba {profile.name.split(" ")[0]}. Mağazanı, randevularını ve kazancını buradan yönet.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <ButtonLink href={`/uzman/${profile.slug}`} variant="outline" size="sm">
              <Store className="h-4 w-4" aria-hidden="true" />
              Mağazamı görüntüle
            </ButtonLink>
            <p className="max-w-xs text-xs leading-relaxed text-slate-500 sm:text-right">
              {profile.verified ? (
                <span className="inline-flex items-center gap-1 font-medium text-accent-700">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Doğrulanmış uzman
                </span>
              ) : (
                "Belge doğrulaman admin incelemesinde."
              )}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            <PanelNav items={navItems} active={tab} onChange={(id) => setTab(id as TabId)} ariaLabel="Uzman paneli menüsü" />
          </div>

          <section className={tab === "overview" ? "min-w-0 space-y-6" : cardClass}>
            {actionError ? (
              <p role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{actionError}</p>
            ) : null}

            {tab === "overview" ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  <StatCard icon={Wallet} label="Bu ay net kazanç" value={formatPrice(stats.net)} hint={`Brüt ${formatPrice(stats.monthlyGross)} · %10 komisyon`} />
                  <StatCard icon={CalendarDays} label="Yaklaşan randevu" value={stats.upcomingCount} hint="Onaylı" />
                  <StatCard icon={ListChecks} label="Tamamlanan görüşme" value={stats.completedCount} hint="Toplam" />
                  <StatCard icon={Bell} label="Okunmamış bildirim" value={unread} hint={`Toplam ${data.notifications.length}`} />
                </div>

                {!profile.verified ? (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Profilin doğrulama bekliyor. Yönetici belgeni inceledikten
                      sonra mağazan doğrulanmış uzman olarak işaretlenecek.
                    </span>
                  </div>
                ) : null}

                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-base font-semibold tracking-tight text-brand-950">Son 7 günlük kazanç</h2>
                        <p className="mt-0.5 text-xs text-slate-500">Tamamlanan görüşmelerden · Toplam {formatPrice(weeklyTotal)}</p>
                      </div>
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-50 text-accent-700">
                        <TrendingUp className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3" role="img" aria-label="Son 7 günlük kazanç grafiği">
                      {weekly.map((item) => {
                        const height = Math.round((item.value / maxWeekly) * 100);
                        return (
                          <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                            <span className="hidden text-[10px] font-medium text-slate-500 sm:block">{formatPrice(item.value)}</span>
                            <div className="w-full rounded-t-lg bg-brand-100" style={{ height: `${Math.max(height, item.value > 0 ? 4 : 0)}%` }} />
                            <span className="text-[11px] text-slate-500">{item.day}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                    <h2 className="text-base font-semibold tracking-tight text-brand-950">Yaklaşan randevular</h2>
                    <p className="mt-0.5 text-xs text-slate-500">Onay bekleyen ve onaylanan görüşmeler</p>
                    {upcoming.length === 0 ? (
                      <p className="mt-5 rounded-2xl border border-dashed border-slate-200 p-5 text-sm text-slate-500">
                        Yaklaşan randevun yok. Müşteriler randevu oluşturup ödemeyi tamamladığında burada görünür.
                      </p>
                    ) : (
                      <ul className="mt-5 space-y-3">
                        {upcoming.slice(0, 3).map((item) => {
                          const meta = statusMeta[item.status];
                          return (
                            <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-3.5">
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-brand-950">{item.customerName}</p>
                                <p className="truncate text-xs text-slate-500">{item.date} · {item.time}</p>
                              </div>
                              <Badge tone={meta.tone}>{meta.label}</Badge>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <button type="button" onClick={() => setTab("appointments")} className="mt-4 inline-flex items-center gap-1 rounded text-sm font-medium text-brand-800 hover:text-brand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">
                      Tüm randevuları gör
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </>
            ) : null}

            {tab === "store" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Mağazam</h2>
                <p className="mt-1 text-sm text-slate-500">Müşterilerin seni UZIO&apos;da böyle görür.</p>
                <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80">
                  <div className="h-24 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 bg-grid" />
                  <div className="px-5 pb-6 sm:px-6">
                    <div className="-mt-10 flex items-end justify-between gap-3">
                      <Avatar name={profile.name} tone={profile.tone} size="lg" src={profile.photo ?? undefined} className="ring-4 ring-white" />
                      <span className="mb-1">
                        <Badge tone={profile.verified ? "green" : "amber"}>
                          {profile.verified ? "Doğrulanmış" : "Doğrulama bekliyor"}
                        </Badge>
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold tracking-tight text-brand-950">{profile.name}</h3>
                    <p className="text-sm text-slate-600">{profile.title}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                      <span>{profile.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{profile.experienceYears} yıl deneyim</span>
                    </div>
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                      {profile.bio || "Henüz tanıtım yazısı eklenmedi. Profilim sekmesinden ekleyebilirsin."}
                    </p>
                    <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500">
                        Mağaza adresi: <span className="font-medium text-brand-900">/uzman/{profile.slug}</span>
                      </p>
                      <ButtonLink href={`/uzman/${profile.slug}`} size="sm" className="shrink-0">
                        Mağazamı görüntüle
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {tab === "services" ? (
              <ExpertServicesManager
                services={services}
                defaultCategory={profile.category}
                onChanged={loadPanel}
              />
            ) : null}

            {tab === "appointments" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Randevularım</h2>
                <p className="mt-1 text-sm text-slate-500">Müşterilerin oluşturduğu randevular.</p>
                {appointments.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={CalendarDays}
                      title="Henüz randevun yok"
                      description="Müşteriler randevu oluşturup ödemeyi tamamladığında randevular burada listelenir."
                    />
                  </div>
                ) : (
                  <ul className="mt-6 space-y-3">
                    {appointments.map((item) => {
                      const meta = statusMeta[item.status];
                      return (
                        <li key={item.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 p-4 sm:flex-row sm:items-center">
                          <div className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-brand-50 py-2 text-center">
                            <span className="text-xl font-semibold leading-none text-brand-900">{item.date.slice(8, 10)}</span>
                            <span className="mt-1 text-[11px] font-medium uppercase tracking-wide text-brand-700">{item.date.slice(5, 7)}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-brand-950">{item.customerName}</p>
                            <p className="mt-1.5 text-xs text-slate-500">{item.date} · {item.time} · {formatPrice(item.price)}</p>
                          </div>
                          <div className="flex flex-col items-start gap-2 sm:items-end">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                            {item.status === "confirmed" ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={busyId === item.id}
                                onClick={() => void completeAppointment(item.id)}
                              >
                                {busyId === item.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                Görüşmeyi tamamlandı işaretle
                              </Button>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : null}

            {tab === "calendar" ? (
              <ExpertCalendarEditor schedule={data.schedule} onChanged={loadPanel} />
            ) : null}

            {tab === "earnings" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Kazançlarım</h2>
                <p className="mt-1 text-sm text-slate-500">Bu ay tamamlanan görüşmelerden örnek özet.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 p-5">
                    <p className="text-xs font-medium text-slate-500">Brüt kazanç</p>
                    <p className="mt-2 text-2xl font-semibold tracking-tight text-brand-950">{formatPrice(stats.monthlyGross)}</p>
                    <p className="mt-1 text-xs text-slate-400">{stats.completedCount} tamamlanan görüşme</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 p-5">
                    <p className="text-xs font-medium text-slate-500">UZIO komisyonu</p>
                    <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-500">−{formatPrice(stats.commission)}</p>
                    <p className="mt-1 text-xs text-slate-400">Sabit %10 oran</p>
                  </div>
                  <div className="rounded-2xl bg-brand-950 p-5 text-white">
                    <p className="text-xs font-medium text-brand-200">Net kazancın</p>
                    <p className="mt-2 text-2xl font-semibold tracking-tight">{formatPrice(stats.net)}</p>
                    <p className="mt-1 text-xs text-brand-300">Tahmini ödeme tutarı</p>
                  </div>
                </div>
                <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Gerçek para transferi (payout) henüz bağlı değil. Buradaki
                    tutarlar test ödemeli randevuların brüt/net dökümüdür.
                  </span>
                </p>
                <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200/80">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <caption className="sr-only">Tamamlanan görüşmelerin kazanç dökümü</caption>
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-medium">Tarih</th>
                        <th scope="col" className="px-4 py-3 font-medium">Müşteri</th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">Brüt</th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">Komisyon</th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">Net</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appointments.filter((item) => item.status === "completed").map((item) => {
                        const commission = Math.round(item.price * 0.1);
                        return (
                          <tr key={item.id} className="text-slate-600">
                            <td className="whitespace-nowrap px-4 py-3">{item.date}</td>
                            <td className="px-4 py-3 font-medium text-brand-950">{item.customerName}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-right">{formatPrice(item.price)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-right">−{formatPrice(commission)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-brand-950">{formatPrice(item.price - commission)}</td>
                          </tr>
                        );
                      })}
                      {appointments.filter((item) => item.status === "completed").length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">Henüz tamamlanan görüşme yok.</td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {tab === "profile" ? (
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-brand-950">Profilim</h2>
                <p className="mt-1 text-sm text-slate-500">Uzman profilini buradan güncelle.</p>
                <div className="mt-5">
                  <ExpertPhotoUpload
                    name={profile.name}
                    tone={profile.tone}
                    photo={profile.photo}
                    onChanged={loadPanel}
                  />
                </div>
                {profileMessage ? (
                  <div role="status" className="mt-5 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50/70 p-4 text-sm text-accent-800">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {profileMessage}
                  </div>
                ) : null}
                <form onSubmit={handleProfileSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
                  <FormField id="expert-name" label="Ad soyad">
                    <input id="expert-name" type="text" value={profile.name} readOnly disabled className={`${inputClasses} bg-slate-50 text-slate-500`} />
                  </FormField>
                  <FormField id="expert-title" label="Uzmanlık başlığı" error={profileErrors.title} required>
                    <input id="expert-title" type="text" value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} aria-invalid={profileErrors.title ? "true" : undefined} className={inputClasses} />
                  </FormField>
                  <FormField id="expert-category" label="Kategori" error={profileErrors.category}>
                    <select id="expert-category" value={draftCategory} onChange={(event) => setDraftCategory(event.target.value)} className={selectClasses}>
                      {categories.map((category) => (
                        <option key={category.slug} value={category.slug}>{category.name}</option>
                      ))}
                    </select>
                  </FormField>
                  <FormField id="expert-city" label="Şehir" error={profileErrors.location}>
                    <input id="expert-city" type="text" value={draftLocation} onChange={(event) => setDraftLocation(event.target.value)} aria-invalid={profileErrors.location ? "true" : undefined} className={inputClasses} />
                  </FormField>
                  <FormField id="expert-bio" label="Hakkında" hint="Mağazanda görünen tanıtım yazın." className="sm:col-span-2">
                    <textarea id="expert-bio" value={draftBio} onChange={(event) => setDraftBio(event.target.value)} aria-describedby="expert-bio-hint" className={textareaClasses} />
                  </FormField>
                  <div className="sm:col-span-2">
                    <Button type="submit" size="md" disabled={profilePending}>
                      {profilePending ? "Kaydediliyor…" : "Değişiklikleri kaydet"}
                    </Button>
                  </div>
                </form>
                <div className="mt-8 rounded-2xl bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-600">
                  <p className="font-semibold text-brand-950">Doğrulama bilgileri</p>
                  <p className="mt-1.5">Eğitim / belge kurumu: {profile.school}</p>
                  <p>T.C. kimlik numarası yalnızca doğrulama için saklanır; profilde gösterilmez.</p>
                  <p className="mt-1">
                    Durum: {profile.verified ? "Doğrulandı" : "İnceleme bekliyor"}
                  </p>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </main>
  );
}
