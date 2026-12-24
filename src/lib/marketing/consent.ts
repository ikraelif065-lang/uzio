export const CONSENT_COOKIE = "uzio_consent";
export const CONSENT_VERSION = 1 as const;

export interface ConsentState {
  version: typeof CONSENT_VERSION;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export type ConsentChoice = "unknown" | "denied" | "analytics" | "all";

export function defaultConsent(now: Date = new Date()): ConsentState {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: false,
    marketing: false,
    updatedAt: now.toISOString(),
  };
}

export function createConsent(
  choice: ConsentChoice,
  now: Date = new Date()
): ConsentState {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: choice === "analytics" || choice === "all",
    // Reklam/izleme teknolojileri henüz kullanılmıyor; kabul edilse de açılmaz.
    marketing: false,
    updatedAt: now.toISOString(),
  };
}

export function parseConsent(raw: string | null | undefined): ConsentState | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    if (record.version !== CONSENT_VERSION) return null;
    if (typeof record.updatedAt !== "string") return null;
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: record.analytics === true,
      marketing: false,
      updatedAt: record.updatedAt,
    };
  } catch {
    return null;
  }
}

export function serializeConsent(state: ConsentState): string {
  return JSON.stringify({
    version: state.version,
    analytics: state.analytics,
    updatedAt: state.updatedAt,
  });
}

export function canTrackAnalytics(state: ConsentState | null): boolean {
  return state?.analytics === true;
}
