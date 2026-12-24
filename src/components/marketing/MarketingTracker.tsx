"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { parseConsent } from "@/lib/marketing/consent";
import {
  captureAttribution,
  getConsentServerSnapshot,
  getConsentSnapshot,
  isServerSnapshot,
  subscribeConsent,
  trackPageView,
} from "@/lib/marketing/client";

/**
 * Sayfa görüntüleme olaylarını ve UTM/referans bilgisini yönetir.
 * Analitik izni yoksa hiçbir şey yapmaz.
 */
export function MarketingTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const snapshot = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  useEffect(() => {
    if (isServerSnapshot(snapshot)) return;
    const consent = parseConsent(snapshot);
    if (!consent?.analytics) return;

    captureAttribution(search ? `?${search}` : "", pathname);
    void trackPageView();
  }, [pathname, search, snapshot]);

  return null;
}
