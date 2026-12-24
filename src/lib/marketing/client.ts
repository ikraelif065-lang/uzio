"use client";

import {
  CONSENT_COOKIE,
  canTrackAnalytics,
  createConsent,
  defaultConsent,
  parseConsent,
  serializeConsent,
  type ConsentChoice,
  type ConsentState,
} from "@/lib/marketing/consent";
import {
  buildAttribution,
  hasAttribution,
  isAttributionFresh,
  parseUtmParams,
  type RawAttribution,
} from "@/lib/marketing/utm";
import type { ClientEventName } from "@/lib/marketing/types";

/* İstemci tarafı pazarlama izleme modülü.
   - Çerez izni verilmeden hiçbir isteğe bağlı depolama yazılmaz ve hiçbir olay gönderilmez.
   - Kişisel veri toplanmaz; yalnızca anonim ziyaretçi kimliği, sayfa yolu ve UTM alanları.

   Not: "use client" yönergesi bu dosyanın yalnızca istemci bileşenlerinden
   import edilmesini sağlar. Saf (server-safe) parçalar ayrı modüllerdir. */

const CONSENT_EVENT = "uzio:consent";
const CONSENT_OPEN_EVENT = "uzio:consent-open";
export const CONSENT_STORAGE_KEY = "uzio_consent_v1";
const VISITOR_KEY = "uzio_vid_v1";
const ATTRIBUTION_KEY = "uzio_attribution_v1";
const SERVER_SNAPSHOT = "__server__";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 180;

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* Depolama kapalıysa sessizce devam et. */
  }
}

function writeConsentCookie(state: ConsentState): void {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(
      serializeConsent(state)
    )}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  } catch {
    /* Çerez yazılamıyorsa izin yine yerel olarak tutulur. */
  }
}

/* ------------------------------ İzin durumu ------------------------------ */

export function readConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  const raw = safeLocalGet(CONSENT_STORAGE_KEY);
  return parseConsent(raw);
}

export function subscribeConsent(callback: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** useSyncExternalStore için anlık görüntü: ham izin dizesi veya "unknown". */
export function getConsentSnapshot(): string {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  const raw = safeLocalGet(CONSENT_STORAGE_KEY);
  return raw && parseConsent(raw) ? raw : "unknown";
}

export function getConsentServerSnapshot(): string {
  return SERVER_SNAPSHOT;
}

export function isServerSnapshot(snapshot: string): boolean {
  return snapshot === SERVER_SNAPSHOT;
}

export function setConsentChoice(choice: ConsentChoice): ConsentState {
  const next = choice === "denied" ? defaultConsent() : createConsent(choice);
  safeLocalSet(CONSENT_STORAGE_KEY, serializeConsent(next));
  writeConsentCookie(next);

  // İzin yoksa veya geri çekildiyse ilişkilendirme verisini de temizle.
  if (!next.analytics) {
    try {
      window.localStorage.removeItem(ATTRIBUTION_KEY);
    } catch {
      /* yoksay */
    }
  }

  window.dispatchEvent(new Event(CONSENT_EVENT));
  return next;
}

export function setNecessaryOnly(): ConsentState {
  return setConsentChoice("denied");
}

export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

export function onOpenConsentPreferences(callback: () => void): () => void {
  window.addEventListener(CONSENT_OPEN_EVENT, callback);
  return () => window.removeEventListener(CONSENT_OPEN_EVENT, callback);
}

/* --------------------------- Ziyaretçi ve UTM ---------------------------- */

export function getOrCreateVisitorId(): string {
  const existing = safeLocalGet(VISITOR_KEY);
  if (existing && /^[a-zA-Z0-9-]{8,64}$/.test(existing)) return existing;

  let id = "";
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      id = crypto.randomUUID();
    }
  } catch {
    /* yoksay */
  }
  if (!id) {
    id = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
  safeLocalSet(VISITOR_KEY, id);
  return id;
}

/** Yalnızca analitik izni varken çağrılır; URL'deki UTM ve ref bilgisini saklar. */
export function captureAttribution(
  search: string,
  pathname: string
): RawAttribution | null {
  const consent = readConsent();
  if (!canTrackAnalytics(consent)) return null;

  const incoming = parseUtmParams(search);
  if (!hasAttribution(incoming)) {
    return readAttribution();
  }

  let stored: RawAttribution | null = null;
  try {
    const raw = safeLocalGet(ATTRIBUTION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RawAttribution;
      if (isAttributionFresh(parsed.capturedAt)) stored = parsed;
    }
  } catch {
    stored = null;
  }

  const incomingHasUtm = Boolean(
    incoming.source || incoming.medium || incoming.campaign || incoming.content || incoming.term
  );
  const merged = incomingHasUtm || !stored
    ? buildAttribution(incoming, pathname)
    : buildAttribution(
        {
          ...stored,
          ref: incoming.ref || stored.ref,
        },
        stored.landingPath
      );

  safeLocalSet(ATTRIBUTION_KEY, JSON.stringify(merged));
  return merged;
}

export function readAttribution(): RawAttribution | null {
  try {
    const raw = safeLocalGet(ATTRIBUTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RawAttribution;
    return isAttributionFresh(parsed.capturedAt) ? parsed : null;
  } catch {
    return null;
  }
}

/* ------------------------------ Olay gönderimi --------------------------- */

export interface ClientTrackProps {
  category?: string;
  expertSlug?: string;
  serviceSlug?: string;
}

export async function trackEvent(
  name: ClientEventName,
  props: ClientTrackProps = {}
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!canTrackAnalytics(readConsent())) return false;

  const attribution = readAttribution();
  const payload = {
    name,
    visitorId: getOrCreateVisitorId(),
    path: window.location.pathname,
    ...props,
    referralCode: attribution?.ref || undefined,
    attribution: attribution ?? undefined,
  };

  try {
    const response = await fetch("/api/marketing/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    return response.ok;
  } catch {
    // Ağ hatası analitik akışını kullanıcı deneyimini bozmadan durdurur.
    return false;
  }
}

export function trackPageView(): Promise<boolean> {
  return trackEvent("page_view");
}
