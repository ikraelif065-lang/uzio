"use client";

import { openConsentPreferences } from "@/lib/marketing/client";

export function ConsentPreferencesLink() {
  return (
    <button
      type="button"
      onClick={openConsentPreferences}
      className="rounded text-left transition-colors hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
    >
      Çerez tercihleri
    </button>
  );
}
