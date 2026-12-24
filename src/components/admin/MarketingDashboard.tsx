"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Check,
  Copy,
  CreditCard,
  Eye,
  FileCheck2,
  FlaskConical,
  Gift,
  Info,
  ListChecks,
  LogOut,
  Megaphone,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormField, inputClasses, selectClasses, textareaClasses } from "@/components/forms/FormField";
import type { AdminOverview, AdminSession, RulesResponse } from "@/lib/marketing/admin";
import type { ReferralRule, ReferralRuleType } from "@/lib/marketing/types";
import { buildCampaignUrl } from "@/lib/marketing/utm";
import { cn, formatPrice } from "@/lib/utils";

type TabId = "overview" | "campaigns" | "referrals" | "verification" | "events";

interface ExpertApplication {
  id: string;
  name: string;
  email: string;
  slug: string;
  title: string;
  category: string;
  school: string;
  tcNo: string;
  verified: boolean;
  createdAt: string;
  document: { id: string; originalName: string | null; mime: string | null; size: number | null; status: string | null } | null;
}
type Phase = "checking" | "login" | "ready" | "error";

const tabs: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Genel bakış", icon: BarChart3 },
  { id: "campaigns", label: "Kampanyalar", icon: Megaphone },
  { id: "referrals", label: "Referanslar", icon: Gift },
  { id: "verification", label: "Uzman doğrulama", icon: FileCheck2 },
  { id: "events", label: "Etkinlikler", icon: ListChecks },
];

const ruleTypeLabels: Record<ReferralRuleType, string> = {
  commission_discount: "Komisyon indirimi (puan)",
  cash_reward: "Nakit ödül (₺)",
  session_credit: "Seans kredisi (adet)",
};

const integrationLabels: Record<string, { label: string; ok: boolean }> = {
  local_file: { label: "Yerel dosya deposu (geliştirme)", ok: true },
  postgres: { label: "PostgreSQL (yönetilen veritabanı)", ok: true },
  sqlite: { label: "Yerel SQLite (geliştirme)", ok: true },
  not_connected: { label: "Bağlı değil", ok: false },
  configured: { label: "İmza sırrı tanımlı · sağlayıcı bağlı değil", ok: false },
  not_configured: { label: "Tanımlı değil (UZIO_WEBHOOK_SECRET)", ok: false },
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatPercent(value: number): string {
  return `%${(value * 100).toFixed(1).replace(".", ",")}`;
}

function CopyValueButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      const absolute = value.startsWith("/") && typeof window !== "undefined"
        ? `${window.location.origin}${value}`
        : value;
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <Button type="button" variant="outline" size="sm" onClick={copy} aria-label={label}>
      {copied ? (
        <Check className="h-4 w-4 text-accent-600" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? "Kopyalandı" : "Kopyala"}
    </Button>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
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
      <p className="mt-2 text-2xl font-semibold tracking-tight text-brand-950">
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}

const emptyRuleDraft = {
  title: "",
  description: "",
  type: "cash_reward" as ReferralRuleType,
  value: "150",
  condition: "completed_booking" as ReferralRule["condition"],
};

export function MarketingDashboard() {
  const [phase, setPhase] = useState<Phase>("checking");
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginPending, setLoginPending] = useState(false);

  const [tab, setTab] = useState<TabId>("overview");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [applications, setApplications] = useState<ExpertApplication[]>([]);
  const [applicationsError, setApplicationsError] = useState<string | null>(null);
  const [verifyBusyId, setVerifyBusyId] = useState<string | null>(null);
  const [rules, setRules] = useState<ReferralRule[]>([]);
  const [ruleDraft, setRuleDraft] = useState(emptyRuleDraft);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [rulesMessage, setRulesMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [rulesSaving, setRulesSaving] = useState(false);

  const [campaignPath, setCampaignPath] = useState("/uzmanlar");
  const [campaignSource, setCampaignSource] = useState("instagram");
  const [campaignMedium, setCampaignMedium] = useState("social");
  const [campaignName, setCampaignName] = useState("yilbasi-2027");
  const [campaignContent, setCampaignContent] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/marketing/overview", {
        cache: "no-store",
      });
      if (response.status === 401 || response.status === 503) {
        const session = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        if (session?.error === "admin_not_configured") setConfigured(false);
        setPhase("login");
        return;
      }
      if (!response.ok) throw new Error("overview_failed");
      const data = (await response.json()) as AdminOverview;
      setOverview(data);
      setRules(data.rules);
      setLoadError(null);
      setPhase("ready");
    } catch {
      setLoadError(
        "Pazarlama verileri yüklenemedi. Sunucu deposu erişilebilir olmayabilir; tekrar deneyebilirsin."
      );
      setPhase("error");
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setApplicationsError(null);
    try {
      const response = await fetch("/api/admin/experts", { cache: "no-store" });
      if (response.status === 401) {
        setPhase("login");
        return;
      }
      if (!response.ok) throw new Error("applications_failed");
      const json = (await response.json()) as { ok?: boolean; applications?: ExpertApplication[] };
      setApplications(json.applications ?? []);
    } catch {
      setApplicationsError("Uzman başvuruları yüklenemedi.");
    }
  }, []);

  async function reviewApplication(id: string, approved: boolean) {
    setVerifyBusyId(id);
    setApplicationsError(null);
    try {
      const response = await fetch(`/api/admin/experts/${id}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      if (response.status === 401) {
        setPhase("login");
        return;
      }
      if (!response.ok) throw new Error("verify_failed");
      await loadApplications();
    } catch {
      setApplicationsError("Doğrulama durumu güncellenemedi.");
    } finally {
      setVerifyBusyId(null);
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/admin/auth/session", { cache: "no-store" });
        const session = (await response.json()) as AdminSession;
        if (cancelled) return;
        setConfigured(session.configured);
        if (session.configured && session.authenticated) {
          await loadOverview();
        } else {
          setPhase("login");
        }
      } catch {
        if (!cancelled) {
          setConfigured(false);
          setPhase("error");
          setLoadError("Sunucuya ulaşılamadı. Lütfen daha sonra tekrar dene.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadOverview]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError(null);
    if (!password) {
      setLoginError("Yönetici şifresini gir.");
      return;
    }
    setLoginPending(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        setPassword("");
        await loadOverview();
      } else if (response.status === 401) {
        setLoginError("Şifre hatalı. Lütfen tekrar dene.");
      } else if (response.status === 503) {
        setConfigured(false);
        setLoginError("ADMIN_PASSWORD tanımlı değil.");
      } else {
        setLoginError("Giriş yapılamadı. Lütfen tekrar dene.");
      }
    } catch {
      setLoginError("Sunucuya ulaşılamadı.");
    } finally {
      setLoginPending(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      /* yoksay */
    }
    setOverview(null);
    setPhase("login");
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadOverview();
    setRefreshing(false);
  }

  async function saveRules(nextRules: ReferralRule[]): Promise<boolean> {
    setRulesSaving(true);
    setRulesMessage(null);
    try {
      const response = await fetch("/api/admin/marketing/rules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rules: nextRules }),
      });
      const data = (await response.json().catch(() => null)) as RulesResponse | null;
      if (!response.ok || !data?.ok || !data.rules) {
        if (response.status === 401) {
          setPhase("login");
          return false;
        }
        const detail = data?.errors?.join(" ") ?? data?.message ?? "Kurallar kaydedilemedi.";
        setRulesMessage({ tone: "error", text: detail });
        return false;
      }
      setRules(data.rules);
      return true;
    } catch {
      setRulesMessage({ tone: "error", text: "Sunucuya ulaşılamadı; kurallar kaydedilmedi." });
      return false;
    } finally {
      setRulesSaving(false);
    }
  }

  async function handleRuleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(ruleDraft.value.replace(",", "."));
    if (ruleDraft.title.trim().length < 3) {
      setRulesMessage({ tone: "error", text: "Kural başlığı en az 3 karakter olmalı." });
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setRulesMessage({ tone: "error", text: "Geçerli bir pozitif değer gir." });
      return;
    }
    if (ruleDraft.type === "commission_discount" && value > 10) {
      setRulesMessage({ tone: "error", text: "Komisyon indirimi en fazla 10 puan olabilir." });
      return;
    }

    const now = new Date().toISOString();
    let nextRules: ReferralRule[];
    if (editingRuleId) {
      nextRules = rules.map((rule) =>
        rule.id === editingRuleId
          ? {
              ...rule,
              title: ruleDraft.title.trim(),
              description: ruleDraft.description.trim(),
              type: ruleDraft.type,
              value,
              condition: ruleDraft.condition,
              updatedAt: now,
            }
          : rule
      );
    } else {
      nextRules = [
        ...rules,
        {
          id: `rule-${Date.now()}`,
          title: ruleDraft.title.trim(),
          description: ruleDraft.description.trim(),
          type: ruleDraft.type,
          value,
          condition: ruleDraft.condition,
          active: true,
          updatedAt: now,
        },
      ];
    }
    const saved = await saveRules(nextRules);
    if (saved) {
      setRulesMessage({
        tone: "ok",
        text: editingRuleId ? "Kural güncellendi." : "Yeni kural eklendi.",
      });
      setRuleDraft(emptyRuleDraft);
      setEditingRuleId(null);
    }
  }

  async function toggleRule(rule: ReferralRule) {
    const saved = await saveRules(
      rules.map((item) =>
        item.id === rule.id
          ? { ...item, active: !item.active, updatedAt: new Date().toISOString() }
          : item
      )
    );
    if (saved) {
      setRulesMessage({
        tone: "ok",
        text: rule.active ? "Kural pasife alındı." : "Kural aktifleştirildi.",
      });
    }
  }

  async function removeRule(rule: ReferralRule) {
    const saved = await saveRules(rules.filter((item) => item.id !== rule.id));
    if (saved) {
      setRulesMessage({ tone: "ok", text: "Kural silindi." });
      if (editingRuleId === rule.id) {
        setEditingRuleId(null);
        setRuleDraft(emptyRuleDraft);
      }
    }
  }

  function startEditRule(rule: ReferralRule) {
    setEditingRuleId(rule.id);
    setRuleDraft({
      title: rule.title,
      description: rule.description,
      type: rule.type,
      value: String(rule.value),
      condition: rule.condition,
    });
    setRulesMessage(null);
  }

  const campaignPreview = useMemo(
    () =>
      buildCampaignUrl("", campaignPath, {
        source: campaignSource,
        medium: campaignMedium,
        campaign: campaignName,
        content: campaignContent,
      }),
    [campaignPath, campaignSource, campaignMedium, campaignName, campaignContent]
  );

  if (phase === "checking") {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-card">
          <p className="text-sm text-slate-600">Yönetim paneli kontrol ediliyor…</p>
        </div>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="container-page py-16">
        <div className="mx-auto max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600">
            <Info className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-lg font-semibold text-brand-950">
            Panel yüklenemedi
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{loadError}</p>
          <Button type="button" className="mt-5" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Tekrar dene
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "login") {
    return (
      <div className="container-page py-12 lg:py-16">
        <div className="mx-auto max-w-md">
          <div className="mb-6 text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Yönetim paneli
            </p>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-brand-950">
              Pazarlama ve Büyüme
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Analitik, kampanya ve referans verilerini görüntülemek için
              yönetici şifresiyle giriş yap.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
            {!configured ? (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Admin girişi yapılandırılmadı.</strong>{" "}
                  Sunucu ortamında <code className="rounded bg-white/70 px-1">ADMIN_PASSWORD</code>{" "}
                  tanımlanmalı. Tanımlanmadan bu panel açılamaz.
                </span>
              </div>
            ) : (
              <form onSubmit={handleLogin} noValidate className="space-y-5">
                {loginError ? (
                  <p
                    role="alert"
                    className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                  >
                    {loginError}
                  </p>
                ) : null}
                <FormField id="admin-password" label="Yönetici şifresi" required>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={loginError ? "true" : undefined}
                    className={inputClasses}
                  />
                </FormField>
                <Button type="submit" size="md" className="w-full" disabled={loginPending}>
                  {loginPending ? "Kontrol ediliyor…" : "Giriş yap"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            )}
            <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
              Oturum httpOnly, HMAC imzalı çerezle 8 saat geçerlidir.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={BarChart3}
          title="Veri bulunamadı"
          description="Pazarlama verileri şu an okunamıyor."
          action={
            <Button type="button" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Yenile
            </Button>
          }
        />
      </div>
    );
  }

  const { metrics, referrals, definitions, integrations, events } = overview;
  const t = metrics.totals;
  const conversionFunnel = [
    { label: "Hizmet görüntüleme", value: t.serviceViews, icon: Eye },
    { label: "Rezervasyon başlatma", value: t.bookingStarted, icon: CalendarCheck },
    { label: "Başarılı rezervasyon", value: t.bookingSucceeded, icon: CreditCard },
    { label: "Tamamlanan işlem", value: t.bookingCompleted, icon: Wallet },
  ];
  const maxFunnel = Math.max(...conversionFunnel.map((step) => step.value), 1);

  return (
    <div className="bg-slate-50/60">
      <div className="border-b border-slate-200/70 bg-white">
        <div className="container-page py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Yönetim · Pazarlama ve Büyüme
              </p>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-brand-950">
                Pazarlama ve Büyüme
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Son güncelleme: {formatDateTime(overview.generatedAt)} ·{" "}
                {overview.totalEvents} kayıtlı olay
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshCw
                  className={cn("h-4 w-4", refreshing && "animate-spin")}
                  aria-hidden="true"
                />
                Yenile
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Çıkış
              </Button>
            </div>
          </div>

          <div
            className="hide-scrollbar -mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0"
            role="tablist"
            aria-label="Pazarlama bölümleri"
          >
            {tabs.map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setTab(item.id);
                    if (item.id === "verification") void loadApplications();
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                    isActive
                      ? "bg-brand-900 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-brand-900"
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        {loadError ? (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {loadError}
          </div>
        ) : null}

        <div role="tabpanel" aria-label="Pazarlama içeriği">
          {tab === "overview" ? (
            <div className="space-y-6">
              {overview.totalEvents === 0 ? (
                <div className="flex items-start gap-2.5 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm leading-relaxed text-brand-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Henüz olay yok. Sitenin herhangi bir sayfasını aç ve çerez
                    bandında <strong>“Analitiği kabul et”</strong> seçeneğini
                    seç; sayfa görüntüleme ve hizmet görüntüleme olayları burada
                    görünmeye başlar.{" "}
                    <Link
                      href="/uzmanlar?utm_source=instagram&utm_medium=social&utm_campaign=test"
                      className="font-medium underline underline-offset-2"
                    >
                      UTM&apos;li örnek bağlantıyı dene
                    </Link>
                    .
                  </span>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <MetricCard icon={Users} label="Toplam ziyaretçi" value={t.visitors} hint="Tekil anonim ziyaretçi" />
                <MetricCard icon={Eye} label="Sayfa görüntüleme" value={t.pageViews} />
                <MetricCard icon={Gift} label="Uzman kayıtları" value={t.expertSignups} hint="Hesap altyapısı bekliyor" />
                <MetricCard icon={Users} label="Müşteri kayıtları" value={t.customerSignups} hint="Hesap altyapısı bekliyor" />
                <MetricCard icon={Search} label="Hizmet görüntülemeleri" value={t.serviceViews} />
                <MetricCard icon={CalendarCheck} label="Rezervasyon başlatma" value={t.bookingStarted} />
                <MetricCard icon={CreditCard} label="Başarılı rezervasyon" value={t.bookingSucceeded} hint="Ödeme entegrasyonu bekliyor" />
                <MetricCard icon={Wallet} label="Tamamlanan işlem" value={t.bookingCompleted} hint="Rezervasyon altyapısı bekliyor" />
              </div>

              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                  <h2 className="text-base font-semibold tracking-tight text-brand-950">
                    Dönüşüm hunisi
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    İstemciden ölçülebilen adımlar ve entegrasyon bekleyen adımlar.
                  </p>
                  <ul className="mt-5 space-y-4">
                    {conversionFunnel.map((step) => {
                      const Icon = step.icon;
                      const width = Math.round((step.value / maxFunnel) * 100);
                      return (
                        <li key={step.label}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="inline-flex items-center gap-2 text-slate-700">
                              <Icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                              {step.label}
                            </span>
                            <span className="font-semibold text-brand-950">{step.value}</span>
                          </div>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-brand-800"
                              style={{ width: `${Math.max(width, step.value > 0 ? 4 : 0)}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-900">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Başarılı rezervasyon ve tamamlanan işlem yalnızca sunucu
                      doğrulamalı işlemlerden üretilir. Ödeme, rezervasyon ve
                      hesap sağlayıcıları bağlı olmadığı için bu adımlar
                      entegrasyona kadar sıfır kalır.
                    </span>
                  </p>
                </section>

                <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                  <h2 className="text-base font-semibold tracking-tight text-brand-950">
                    Kategori bazında dönüşüm
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Oran: başarılı ödeme / hizmet görüntüleme.
                  </p>
                  {metrics.categories.length === 0 ? (
                    <p className="mt-5 rounded-2xl border border-dashed border-slate-200 p-5 text-sm text-slate-500">
                      Henüz kategori verisi yok. Hizmet sayfaları görüntülendikçe
                      burada listelenir.
                    </p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[420px] text-left text-sm">
                        <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                          <tr>
                            <th scope="col" className="py-2.5 pr-3 font-medium">Kategori</th>
                            <th scope="col" className="px-3 py-2.5 text-right font-medium">Görüntüleme</th>
                            <th scope="col" className="px-3 py-2.5 text-right font-medium">Başlatma</th>
                            <th scope="col" className="px-3 py-2.5 text-right font-medium">Ödeme</th>
                            <th scope="col" className="py-2.5 pl-3 text-right font-medium">Dönüşüm</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {metrics.categories.map((row) => (
                            <tr key={row.category} className="text-slate-600">
                              <td className="py-2.5 pr-3 font-medium text-brand-950">{row.category}</td>
                              <td className="px-3 py-2.5 text-right">{row.serviceViews}</td>
                              <td className="px-3 py-2.5 text-right">{row.bookingStarted}</td>
                              <td className="px-3 py-2.5 text-right">{row.payments}</td>
                              <td className="py-2.5 pl-3 text-right font-medium text-brand-950">
                                {formatPercent(row.conversionRate)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>

              {metrics.daily.length > 0 ? (
                <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                  <h2 className="text-base font-semibold tracking-tight text-brand-950">
                    Günlük ziyaretçi
                  </h2>
                  <div className="mt-5 flex h-36 items-end gap-2 sm:gap-3" role="img" aria-label="Günlük tekil ziyaretçi grafiği">
                    {metrics.daily.map((point) => {
                      const max = Math.max(...metrics.daily.map((item) => item.visitors), 1);
                      const height = Math.round((point.visitors / max) * 100);
                      return (
                        <div key={point.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                          <span className="text-[10px] font-medium text-slate-500">{point.visitors}</span>
                          <div
                            className="w-full rounded-t-lg bg-brand-100"
                            style={{ height: `${Math.max(height, point.visitors > 0 ? 4 : 0)}%` }}
                          />
                          <span className="text-[10px] text-slate-400">{point.date.slice(5)}</span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </div>
          ) : null}

          {tab === "campaigns" ? (
            <div className="space-y-6">
              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-base font-semibold tracking-tight text-brand-950">
                  Kampanya bağlantısı oluştur
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Bağlantıya tıklayan ve analitiği kabul eden ziyaretçilerin
                  kaynağı, mecra ve kampanya bilgisi otomatik kaydedilir.
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <label htmlFor="campaign-path" className="mb-1.5 block text-sm font-medium text-brand-950">Sayfa</label>
                    <select id="campaign-path" value={campaignPath} onChange={(e) => setCampaignPath(e.target.value)} className={selectClasses}>
                      <option value="/">Ana sayfa</option>
                      <option value="/uzmanlar">Uzmanlar</option>
                      <option value="/kategoriler">Kategoriler</option>
                      <option value="/uzman-ol">Uzman ol</option>
                      <option value="/kayit?rol=uzman">Uzman kaydı</option>
                      <option value="/kayit">Kayıt</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="campaign-source" className="mb-1.5 block text-sm font-medium text-brand-950">Kaynak (utm_source)</label>
                    <input id="campaign-source" value={campaignSource} onChange={(e) => setCampaignSource(e.target.value)} className={inputClasses} placeholder="instagram" />
                  </div>
                  <div>
                    <label htmlFor="campaign-medium" className="mb-1.5 block text-sm font-medium text-brand-950">Mecra (utm_medium)</label>
                    <input id="campaign-medium" value={campaignMedium} onChange={(e) => setCampaignMedium(e.target.value)} className={inputClasses} placeholder="social" />
                  </div>
                  <div>
                    <label htmlFor="campaign-name" className="mb-1.5 block text-sm font-medium text-brand-950">Kampanya (utm_campaign)</label>
                    <input id="campaign-name" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className={inputClasses} placeholder="yilbasi-2027" />
                  </div>
                  <div>
                    <label htmlFor="campaign-content" className="mb-1.5 block text-sm font-medium text-brand-950">İçerik (utm_content)</label>
                    <input id="campaign-content" value={campaignContent} onChange={(e) => setCampaignContent(e.target.value)} className={inputClasses} placeholder="reels-1" />
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="break-all font-mono text-xs leading-relaxed text-slate-600">{campaignPreview}</p>
                  <div className="shrink-0">
                    <CopyValueButton value={campaignPreview} label="Kampanya bağlantısını kopyala" />
                  </div>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-base font-semibold tracking-tight text-brand-950">
                  Reklam kaynakları
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  UTM bilgisi taşıyan olaylardan otomatik hesaplanır (son 30 gün
                  ilişkilendirme penceresi, istemci tarafı).
                </p>
                {metrics.campaigns.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={Megaphone}
                      title="Henüz kampanya verisi yok"
                      description="Yukarıdaki bağlantıyı paylaş; analitiği kabul eden ziyaretçiler geldikçe kampanya burada listelenir."
                    />
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th scope="col" className="py-2.5 pr-3 font-medium">Kaynak</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">Mecra</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">Kampanya</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">İçerik</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-medium">Ziyaretçi</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-medium">Olay</th>
                          <th scope="col" className="px-3 py-2.5 text-right font-medium">Başlatma</th>
                          <th scope="col" className="py-2.5 pl-3 text-right font-medium">Ödeme</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {metrics.campaigns.map((row) => (
                          <tr key={`${row.source}-${row.medium}-${row.campaign}-${row.content}`} className="text-slate-600">
                            <td className="py-2.5 pr-3 font-medium text-brand-950">{row.source}</td>
                            <td className="px-3 py-2.5">{row.medium}</td>
                            <td className="px-3 py-2.5">{row.campaign || "—"}</td>
                            <td className="px-3 py-2.5">{row.content || "—"}</td>
                            <td className="px-3 py-2.5 text-right">{row.visitors}</td>
                            <td className="px-3 py-2.5 text-right">{row.events}</td>
                            <td className="px-3 py-2.5 text-right">{row.bookingStarted}</td>
                            <td className="py-2.5 pl-3 text-right">{row.payments}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          ) : null}

          {tab === "referrals" ? (
            <div className="space-y-6">
              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight text-brand-950">
                      Uzman referans kodları
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      Her uzmanın benzersiz kodu ve paylaşılabilir profil
                      bağlantısı vardır. Ziyaretler ve sunucu doğrulamalı
                      tamamlanan rezervasyonlar kodla ilişkilendirilir.
                    </p>
                  </div>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th scope="col" className="py-2.5 pr-3 font-medium">Uzman</th>
                        <th scope="col" className="px-3 py-2.5 font-medium">Kod</th>
                        <th scope="col" className="px-3 py-2.5 font-medium">Bağlantı</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-medium">Ziyaret</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-medium">Kayıt</th>
                        <th scope="col" className="px-3 py-2.5 text-right font-medium">Tamamlanan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {referrals.map((row) => (
                        <tr key={row.expertSlug} className="text-slate-600">
                          <td className="py-3 pr-3">
                            <Link
                              href={`/uzman/${row.expertSlug}`}
                              className="font-medium text-brand-950 underline-offset-2 hover:underline"
                            >
                              {row.expertName}
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-brand-900">{row.code}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <span className="max-w-[200px] truncate font-mono text-xs text-slate-500">{row.link}</span>
                              <CopyValueButton value={row.link} label={`${row.expertName} referans bağlantısını kopyala`} />
                            </div>
                          </td>
                          <td className="px-3 py-3 text-right">{row.visits}</td>
                          <td className="px-3 py-3 text-right">{row.signups}</td>
                          <td className="px-3 py-3 text-right font-medium text-brand-950">{row.completedBookings}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-base font-semibold tracking-tight text-brand-950">
                  Ödül ve komisyon kuralları
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  Kurallar admin tarafından eklenip düzenlenebilir. Kural
                  motoru ödeme/komisyon altyapısı bağlanana kadar yalnızca kural
                  tanımı olarak saklanır; otomatik ödeme veya komisyon
                  uygulanmaz.
                </p>

                {rulesMessage ? (
                  <div
                    role={rulesMessage.tone === "error" ? "alert" : "status"}
                    className={cn(
                      "mt-4 flex items-start gap-2.5 rounded-2xl border p-4 text-sm leading-relaxed",
                      rulesMessage.tone === "error"
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : "border-accent-200 bg-accent-50/70 text-accent-800"
                    )}
                  >
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {rulesMessage.text}
                  </div>
                ) : null}

                <ul className="mt-5 space-y-3">
                  {rules.length === 0 ? (
                    <li>
                      <EmptyState
                        icon={Gift}
                        title="Henüz kural yok"
                        description="Aşağıdaki formdan ilk ödül kuralını ekleyebilirsin."
                      />
                    </li>
                  ) : null}
                  {rules.map((rule) => (
                    <li
                      key={rule.id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 p-4 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-950">
                          {rule.title}
                          <Badge tone={rule.active ? "green" : "slate"}>
                            {rule.active ? "Aktif" : "Pasif"}
                          </Badge>
                          <Badge tone="navy">
                            {rule.condition === "signup" ? "Kayıt" : "Tamamlanan rezervasyon"}
                          </Badge>
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{rule.description || "—"}</p>
                        <p className="mt-1.5 text-xs font-medium text-brand-800">
                          {ruleTypeLabels[rule.type]}: {rule.value}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => startEditRule(rule)}>
                          Düzenle
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={rulesSaving}
                          onClick={() => void toggleRule(rule)}
                        >
                          {rule.active ? "Pasife al" : "Aktifleştir"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={rulesSaving}
                          onClick={() => void removeRule(rule)}
                          aria-label={`${rule.title} kuralını sil`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          Sil
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>

                <form onSubmit={handleRuleSubmit} noValidate className="mt-6 rounded-2xl bg-slate-50/80 p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-brand-950">
                    {editingRuleId ? "Kuralı düzenle" : "Yeni kural ekle"}
                  </h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <FormField id="rule-title" label="Başlık" required>
                      <input
                        id="rule-title"
                        value={ruleDraft.title}
                        onChange={(e) => setRuleDraft((d) => ({ ...d, title: e.target.value }))}
                        className={inputClasses}
                        placeholder="Örn: Kayıt başına nakit ödül"
                      />
                    </FormField>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField id="rule-type" label="Ödül türü">
                        <select
                          id="rule-type"
                          value={ruleDraft.type}
                          onChange={(e) => setRuleDraft((d) => ({ ...d, type: e.target.value as ReferralRuleType }))}
                          className={selectClasses}
                        >
                          <option value="commission_discount">Komisyon indirimi (puan)</option>
                          <option value="cash_reward">Nakit ödül (₺)</option>
                          <option value="session_credit">Seans kredisi (adet)</option>
                        </select>
                      </FormField>
                      <FormField id="rule-value" label="Değer" required>
                        <input
                          id="rule-value"
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={ruleDraft.value}
                          onChange={(e) => setRuleDraft((d) => ({ ...d, value: e.target.value }))}
                          className={inputClasses}
                        />
                      </FormField>
                    </div>
                    <FormField id="rule-condition" label="Koşul">
                      <select
                        id="rule-condition"
                        value={ruleDraft.condition}
                        onChange={(e) =>
                          setRuleDraft((d) => ({ ...d, condition: e.target.value as ReferralRule["condition"] }))
                        }
                        className={selectClasses}
                      >
                        <option value="signup">Kayıt tamamlandığında</option>
                        <option value="completed_booking">Rezervasyon tamamlandığında</option>
                      </select>
                    </FormField>
                    <FormField id="rule-description" label="Açıklama">
                      <textarea
                        id="rule-description"
                        value={ruleDraft.description}
                        onChange={(e) => setRuleDraft((d) => ({ ...d, description: e.target.value }))}
                        className={textareaClasses}
                        rows={2}
                      />
                    </FormField>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button type="submit" size="sm" disabled={rulesSaving}>
                      {rulesSaving ? "Kaydediliyor…" : editingRuleId ? "Güncelle" : "Kural ekle"}
                    </Button>
                    {editingRuleId ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingRuleId(null);
                          setRuleDraft(emptyRuleDraft);
                        }}
                      >
                        Vazgeç
                      </Button>
                    ) : null}
                  </div>
                  <p className="mt-3 text-xs text-slate-400">
                    Örnek değer: nakit ödül için {formatPrice(150)}. Komisyon indirimi 0–10 puan arasında olabilir.
                  </p>
                </form>
              </section>
            </div>
          ) : null}

          {tab === "verification" ? (
            <div className="space-y-6">
              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight text-brand-950">
                      Uzman doğrulama başvuruları
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      Uzman kaydında istenen T.C. kimlik numarası ve eğitim
                      belgesi yalnızca burada, yetkili yönetici tarafından
                      incelenir. Karar uzmana bildirim olarak iletilir ve
                      profiline yansır.
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={() => void loadApplications()}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Yenile
                  </Button>
                </div>

                {applicationsError ? (
                  <p role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                    {applicationsError}
                  </p>
                ) : null}

                {applications.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={FileCheck2}
                      title="Başvuru yok"
                      description="Bir uzman kayıt formunu doldurduğunda başvurusu burada listelenir."
                    />
                  </div>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {applications.map((app) => (
                      <li key={app.id} className="rounded-2xl border border-slate-200/80 p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-950">
                              {app.name}
                              <Badge tone={app.verified ? "green" : "amber"}>
                                {app.verified ? "Doğrulandı" : "İnceleme bekliyor"}
                              </Badge>
                            </p>
                            <p className="mt-0.5 text-sm text-slate-600">
                              {app.title} · {app.email}
                            </p>
                            <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-xs text-slate-600 sm:grid-cols-2">
                              <div>
                                <dt className="inline font-medium text-slate-500">Kategori: </dt>
                                <dd className="inline">{app.category}</dd>
                              </div>
                              <div>
                                <dt className="inline font-medium text-slate-500">Başvuru: </dt>
                                <dd className="inline">{formatDateTime(app.createdAt)}</dd>
                              </div>
                              <div>
                                <dt className="inline font-medium text-slate-500">Eğitim / kurum: </dt>
                                <dd className="inline">{app.school}</dd>
                              </div>
                              <div>
                                <dt className="inline font-medium text-slate-500">T.C. kimlik no: </dt>
                                <dd className="inline font-mono tracking-wide">{app.tcNo}</dd>
                              </div>
                            </dl>
                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-medium text-slate-500">Belge:</span>
                              {app.document ? (
                                <a
                                  href={`/api/admin/documents/${app.document.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-brand-800 transition-colors hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                                >
                                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  {app.document.originalName ?? "Belgeyi indir"}
                                  {app.document.size ? ` (${Math.round(app.document.size / 1024)} KB)` : ""}
                                </a>
                              ) : (
                                <span className="text-slate-400">Belge yüklenmemiş</span>
                              )}
                              <Link href={`/uzman/${app.slug}`} className="rounded-lg px-2 py-1.5 font-medium text-brand-800 underline-offset-2 hover:underline">
                                Profili gör
                              </Link>
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-wrap gap-2">
                            {app.verified ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={verifyBusyId === app.id}
                                onClick={() => void reviewApplication(app.id, false)}
                              >
                                Doğrulamayı kaldır
                              </Button>
                            ) : (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={verifyBusyId === app.id}
                                  onClick={() => void reviewApplication(app.id, true)}
                                >
                                  Onayla ve doğrula
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={verifyBusyId === app.id}
                                  onClick={() => void reviewApplication(app.id, false)}
                                >
                                  Reddet
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Belgeler ve T.C. kimlik numaraları kişisel veridir; yalnızca
                    yetkili yöneticiler erişebilir. Bu sürümde dosyalar sunucudaki
                    yerel <code>.data/uploads</code> klasöründe tutulur; üretimde
                    şifreli nesne depolaması ve erişim logları kullanılmalıdır.
                  </span>
                </p>
              </section>
            </div>
          ) : null}

          {tab === "events" ? (
            <div className="space-y-6">
              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-base font-semibold tracking-tight text-brand-950">
                  Dönüşüm olayları sözlüğü
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                  İstemciden gelen olaylar sunucuda şemaya göre doğrulanır.
                  Ödeme, rezervasyon ve kayıt olayları istemci API&apos;sinde
                  reddedilir; yalnızca sunucu doğrulamalı işlemlerden üretilebilir.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th scope="col" className="py-2.5 pr-3 font-medium">Olay</th>
                        <th scope="col" className="px-3 py-2.5 font-medium">Kaynak</th>
                        <th scope="col" className="px-3 py-2.5 font-medium">Durum</th>
                        <th scope="col" className="px-3 py-2.5 font-medium">Dönüşüm</th>
                        <th scope="col" className="py-2.5 pl-3 font-medium">Ne zaman etkinleşir?</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {definitions.map((definition) => (
                        <tr key={definition.name} className="align-top text-slate-600">
                          <td className="py-3 pr-3">
                            <p className="font-mono text-xs font-semibold text-brand-950">{definition.name}</p>
                            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">{definition.description}</p>
                          </td>
                          <td className="px-3 py-3 text-xs">
                            {definition.origin === "client" ? "İstemci (izinli)" : "Sunucu (doğrulamalı)"}
                          </td>
                          <td className="px-3 py-3">
                            <Badge tone={definition.status === "active" ? "green" : "amber"}>
                              {definition.status === "active" ? "Aktif" : "Entegrasyon bekliyor"}
                            </Badge>
                          </td>
                          <td className="px-3 py-3 text-xs">{definition.conversion ? "Evet" : "Hayır"}</td>
                          <td className="py-3 pl-3 text-xs">{definition.opens}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <h2 className="text-base font-semibold tracking-tight text-brand-950">
                  Entegrasyon durumu
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Veri deposu", integrations.storage],
                    ["Hesap altyapısı", integrations.accounts],
                    ["Ödeme sağlayıcısı", integrations.payments],
                    ["Rezervasyon servisi", integrations.bookings],
                    ["Veritabanı RLS", integrations.databaseRls],
                    ["Sağlayıcı webhook'u (imza sözleşmesi)", integrations.webhook],
                    ["Reklam platformları (piksel/CAPI)", integrations.adPlatforms],
                  ].map(([label, status]) => {
                    const info = integrationLabels[status] ?? {
                      label: "Bağlı değil",
                      ok: false,
                    };
                    return (
                      <div key={label} className="rounded-2xl border border-slate-200/80 p-4">
                        <p className="text-xs text-slate-500">{label}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span
                            className={cn(
                              "h-2 w-2 rounded-full",
                              info.ok ? "bg-accent-500" : "bg-amber-400"
                            )}
                            aria-hidden="true"
                          />
                          <p className="text-sm font-medium text-brand-950">{info.label}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
                  <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Bu ortamda veriler sunucudaki yerel bir JSON dosyasında
                    tutulur ve tek sunucu için uygundur. Üretimde kalıcı
                    veritabanı, kullanıcı bazlı RLS politikaları, gerçek admin
                    kimlik doğrulaması ve ödeme/rezervasyon doğrulama
                    servisleri bağlanmalıdır. Reklam pikselleri kullanıcı onayı
                    olmadan yüklenmez; bu sürümde hiçbir reklam platformu bağlı
                    değildir.
                  </span>
                </p>
              </section>

              <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold tracking-tight text-brand-950">
                      Son olaylar
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {overview.totalEvents} kayıttan en yeni {events.length} tanesi. Kişisel veri tutulmaz.
                    </p>
                  </div>
                </div>
                {events.length === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon={ListChecks}
                      title="Henüz olay kaydı yok"
                      description="Analitik izni verildikten sonra sayfa görüntülemeleri burada listelenir."
                    />
                  </div>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[860px] text-left text-sm">
                      <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th scope="col" className="py-2.5 pr-3 font-medium">Zaman</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">Olay</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">Sayfa</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">Kategori</th>
                          <th scope="col" className="px-3 py-2.5 font-medium">Kaynak / Kampanya</th>
                          <th scope="col" className="py-2.5 pl-3 font-medium">Referans</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {events.map((event) => (
                          <tr key={event.id} className="text-slate-600">
                            <td className="whitespace-nowrap py-2.5 pr-3 text-xs">{formatDateTime(event.occurredAt)}</td>
                            <td className="whitespace-nowrap px-3 py-2.5">
                              <span className="rounded-full bg-brand-50 px-2 py-0.5 font-mono text-[11px] font-medium text-brand-800">
                                {event.name}
                              </span>
                            </td>
                            <td className="max-w-[200px] truncate px-3 py-2.5 text-xs">{event.path ?? "—"}</td>
                            <td className="px-3 py-2.5 text-xs">{event.category ?? "—"}</td>
                            <td className="px-3 py-2.5 text-xs">
                              {event.source ? (
                                <>
                                  {event.source}
                                  {event.medium ? ` / ${event.medium}` : ""}
                                  {event.campaign ? ` · ${event.campaign}` : ""}
                                </>
                              ) : (
                                "doğrudan"
                              )}
                            </td>
                            <td className="whitespace-nowrap py-2.5 pl-3 font-mono text-[11px]">{event.referralCode ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
