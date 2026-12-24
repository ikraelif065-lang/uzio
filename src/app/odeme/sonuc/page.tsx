import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Info, XCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Ödeme sonucu",
  description: "UZIO ödeme işleminin sonucu.",
  robots: { index: false, follow: false },
};

export default async function OdemeSonucPage({
  searchParams,
}: {
  searchParams: Promise<{ durum?: string }>;
}) {
  const params = await searchParams;
  const basarili = params.durum === "basarili";

  return (
    <main id="main-content" className="bg-white">
      <section className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200/80 bg-white p-7 text-center shadow-card sm:p-9">
          <span
            className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${
              basarili ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
            }`}
          >
            {basarili ? (
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            ) : (
              <XCircle className="h-7 w-7" aria-hidden="true" />
            )}
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-brand-950">
            {basarili ? "Ödemen alındı" : "Ödeme tamamlanamadı"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {basarili
              ? "Ödeme sağlayıcısı işlemi onayladığında randevun veya paketin otomatik olarak aktifleşir. Onayı panelinden takip edebilirsin."
              : "İşlem tamamlanmadı ya da iptal edildi. Kartından herhangi bir tutar çekilmediyse tekrar deneyebilirsin."}
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/panelim"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
            >
              Panelime git
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-brand-900 transition-colors hover:bg-slate-50"
            >
              Ana sayfa
            </Link>
          </div>
          <p className="mt-6 flex items-start gap-2 rounded-2xl bg-slate-50 p-3.5 text-left text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Ödeme onayı saat farkı nedeniyle birkaç dakika sürebilir. Tutar
            çekildiyse panelinde birkaç dakika içinde görünür.
          </p>
        </div>
      </section>
    </main>
  );
}
