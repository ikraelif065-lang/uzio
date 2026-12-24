"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  getConsentServerSnapshot,
  getConsentSnapshot,
  isServerSnapshot,
  onOpenConsentPreferences,
  setConsentChoice,
  subscribeConsent,
} from "@/lib/marketing/client";

export function ConsentBanner() {
  const snapshot = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  useEffect(
    () => onOpenConsentPreferences(() => setPreferencesOpen(true)),
    []
  );

  if (isServerSnapshot(snapshot)) return null;

  const needsDecision = snapshot === "unknown";
  if (!needsDecision && !preferencesOpen) return null;

  function choose(choice: "analytics" | "denied") {
    setConsentChoice(choice);
    setPreferencesOpen(false);
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      aria-describedby="consent-description"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-3xl animate-fade-up rounded-2xl border border-slate-200 bg-white p-4 shadow-lift sm:inset-x-4 sm:bottom-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-800 sm:grid">
          <Cookie className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="consent-title"
            className="text-sm font-semibold text-brand-950"
          >
            Çerezler ve gizliliğin
          </h2>
          <p
            id="consent-description"
            className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm"
          >
            Zorunlu çerezler sitenin çalışması için kullanılır. İsteğe bağlı
            analitik çerezler ise yalnızca sen onay verirsen etkinleşir;
            sayfa görüntüleme ve kampanya kaynağı gibi anonim istatistikleri
            toplar. Kişisel verilerin toplanmaz.{" "}
            <Link
              href="/kvkk"
              className="font-medium text-brand-800 underline underline-offset-2 hover:text-brand-950"
            >
              Ayrıntılar
            </Link>
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              size="sm"
              onClick={() => choose("analytics")}
              className="sm:order-2"
            >
              Analitiği kabul et
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => choose("denied")}
              className="sm:order-1"
            >
              Sadece zorunlu
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
