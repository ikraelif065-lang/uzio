import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

const benefits = [
  "Kendi dijital mağazan ve uzman profilin",
  "Kendi fiyatlarını ve paketlerini belirle",
  "Sabit ve şeffaf %10 komisyon",
  "Hizmet, takvim ve kazanç yönetimi tek panelde",
];

export function ExpertCTA() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="uzman-cta-baslik">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 bg-grid p-8 text-white shadow-lift sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-accent-300">
                Uzmanlar için
              </p>
              <h2
                id="uzman-cta-baslik"
                className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
              >
                Uzmanlığını kendi dijital mağazana dönüştür.
              </h2>
              <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-brand-200 sm:text-base">
                Psikolog, öğretmen, tasarımcı, yazılımcı, spor eğitmeni ya da
                farklı bir alanda uzmansan UZIO&apos;da kendi mağazanı aç,
                hizmetlerini sun ve yeni müşterilerle buluş.
              </p>

              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 text-sm text-brand-100"
                  >
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-500/20 text-accent-300">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/uzman-ol" variant="white" size="md">
                  Uzman ol
                </ButtonLink>
                <ButtonLink
                  href="/uzman-ol#komisyon"
                  variant="outline"
                  size="md"
                  className="border-white/20 bg-transparent text-white hover:border-white/40 hover:bg-white/10"
                >
                  Komisyonu gör
                </ButtonLink>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-200">
                Sabit komisyon
              </p>
              <p className="mt-2 text-5xl font-semibold tracking-tight">
                %10
              </p>
              <p className="mt-2 text-sm leading-relaxed text-brand-200">
                Gerçekleşen her satıştan yalnızca %10 platform komisyonu.
                Aylık ücret yok.
              </p>
              <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-brand-200">Örnek hizmet bedeli</span>
                  <span className="font-medium">1.000 ₺</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-brand-200">UZIO komisyonu</span>
                  <span className="font-medium text-brand-200">−100 ₺</span>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-xl bg-accent-500/15 px-3.5 py-2.5">
                  <span className="font-medium text-accent-200">
                    Uzmana kalan
                  </span>
                  <span className="text-base font-semibold">900 ₺</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
