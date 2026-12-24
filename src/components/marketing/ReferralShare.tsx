"use client";

import { useState } from "react";
import { Check, Copy, Gift } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildReferralLink, makeReferralCode } from "@/lib/marketing/utm";

export function ReferralShare({
  expertSlug,
  compact = false,
}: {
  expertSlug: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const code = makeReferralCode(expertSlug);
  const relativeLink = buildReferralLink(expertSlug);

  async function copyLink() {
    const absolute =
      typeof window !== "undefined"
        ? `${window.location.origin}${relativeLink}`
        : relativeLink;
    try {
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (compact) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={copyLink}
        className="w-full"
      >
        {copied ? (
          <Check className="h-4 w-4 text-accent-600" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        {copied ? "Bağlantı kopyalandı" : "Referans bağlantımı kopyala"}
      </Button>
    );
  }

  return (
    <section
      aria-labelledby="referans-baslik"
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-card"
    >
      <h2
        id="referans-baslik"
        className="flex items-center gap-2 text-base font-semibold tracking-tight text-brand-950"
      >
        <Gift className="h-4 w-4 text-accent-600" aria-hidden="true" />
        Referans bağlantın
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        Profilini bu bağlantıyla paylaş; gelen ziyaretçiler, kayıtlar ve
        tamamlanan rezervasyonlar referans kodunla ilişkilendirilir.
      </p>
      <div className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-slate-400">
          Referans kodu
        </p>
        <p className="mt-0.5 font-mono text-sm font-semibold text-brand-950">
          {code}
        </p>
      </div>
      <p className="mt-2.5 break-all rounded-xl bg-slate-50 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-600">
        {relativeLink}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={copyLink}
        className="mt-3 w-full"
      >
        {copied ? (
          <Check className="h-4 w-4 text-accent-600" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        {copied ? "Bağlantı kopyalandı" : "Bağlantıyı kopyala"}
      </Button>
    </section>
  );
}
