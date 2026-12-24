"use client";

import { useEffect, useId } from "react";
import { CreditCard, X } from "lucide-react";

/**
 * PayTR iFrame ödeme ekranı. Sunucudan gelen iframe token ile
 * https://www.paytr.com/odeme/guvenli/{token} adresi açılır.
 * Ödeme sonucu PayTR callback'i ile sunucuda doğrulanır.
 */
export function PaytrCheckoutDialog({
  open,
  token,
  onClose,
}: {
  open: boolean;
  token: string;
  onClose: () => void;
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open || !token) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Kapat"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-brand-950/50 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 id={titleId} className="flex items-center gap-2 text-base font-semibold text-brand-950">
            <CreditCard className="h-5 w-5 text-accent-600" aria-hidden="true" />
            Güvenli ödeme
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ödeme penceresini kapat"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50">
          <iframe
            title="PayTR güvenli ödeme formu"
            src={`https://www.paytr.com/odeme/guvenli/${encodeURIComponent(token)}`}
            className="block min-h-[620px] w-full border-0"
            allow="payment"
          />
        </div>
        <p className="border-t border-slate-100 px-5 py-3 text-center text-[11px] leading-relaxed text-slate-500">
          Kart bilgilerin yalnızca PayTR&apos;nin güvenli sayfasında girilir; UZIO kart bilgisi görmez.
          Ödeme tamamlanınca randevun/paketin otomatik onaylanır.
        </p>
      </div>
    </div>
  );
}
