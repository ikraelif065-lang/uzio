import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  CalendarDays,
  Check,
  Info,
  Package,
  Sparkles,
  Star,
  Store,
  Tag,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { CommissionCalculator } from "@/components/uzman-ol/CommissionCalculator";
import { StorefrontPreview } from "@/components/uzman-ol/StorefrontPreview";
import { expertFaqs } from "@/lib/data/faqs";

export const metadata: Metadata = {
  title: "Uzman ol",
  description:
    "Uzmanlığını kendi dijital mağazana dönüştür. UZIO'da sabit %10 komisyonla mağazanı aç, hizmetlerini paketle ve yeni müşterilerle buluş.",
  alternates: {
    canonical: "/uzman-ol",
  },
};

const benefits = [
  {
    icon: Store,
    title: "Kendi dijital mağazan",
    description:
      "Uzman profilin ve hizmetlerin tek bir mağaza sayfasında toplanır. Müşteriler seni kolayca keşfeder.",
  },
  {
    icon: Tag,
    title: "Kendi fiyatını belirle",
    description:
      "Seans ücretlerini ve paket fiyatlarını sen belirlersin. Kampanya ya da indirim için kimseye bağlı değilsin.",
  },
  {
    icon: BadgePercent,
    title: "Sabit %10 komisyon",
    description:
      "Aylık ücret yok. Yalnızca gerçekleşen her satıştan %10 platform komisyonu ayrılır.",
  },
  {
    icon: Package,
    title: "Hizmetlerini paketle",
    description:
      "Tek seansın yanında 4'lü ve 8'li paketler sunarak düzenli gelir ve sadık müşteriler oluştur.",
  },
  {
    icon: CalendarDays,
    title: "Takvimini yönet",
    description:
      "Müsait saatlerini kolayca belirle, randevularını ve günlük planını tek ekrandan takip et.",
  },
  {
    icon: Star,
    title: "Yorumlarla güven kazan",
    description:
      "Gerçek değerlendirmeler profiline güven katar; yüksek puanlı uzmanlar keşfet sayfasında öne çıkar.",
  },
];

const steps = [
  {
    number: "01",
    title: "Başvur",
    description:
      "Uzmanlık alanını, deneyimini ve eğitim belgeni paylaşarak kayıt formunu doldur.",
  },
  {
    number: "02",
    title: "Mağazanı oluştur",
    description:
      "Profilini, tanıtım yazını ve hizmetlerini ekleyerek mağazanı yayına hazırla.",
  },
  {
    number: "03",
    title: "Hizmetlerini yayınla",
    description:
      "Tek seans ve paket seçeneklerini fiyat ve süre bilgileriyle yayınla.",
  },
  {
    number: "04",
    title: "Müşterilerle buluş",
    description:
      "Ödeme ve randevu altyapısı yayına alındığında randevu almaya başla.",
  },
];

export default function UzmanOlPage() {
  return (
    <main id="main-content" className="bg-white">
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-brand-50 via-white to-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_at_top,black_15%,transparent_70%)]" />
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent-100/60 blur-3xl" />
        </div>
        <div className="container-page relative grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-800 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              Uzmanlar için
            </p>
            <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-brand-950 sm:text-5xl">
              Uzmanlığını kendi dijital mağazana dönüştür.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
              Psikolog, öğretmen, tasarımcı, yazılımcı, spor eğitmeni ya da
              farklı bir alanda uzmansan UZIO&apos;da mağazanı aç, hizmetlerini
              sun ve doğru müşterilerle buluş.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/kayit?rol=uzman" variant="primary" size="lg">
                Uzman olarak kayıt ol
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="#komisyon" variant="outline" size="lg">
                Komisyonu hesapla
              </ButtonLink>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
              {["Sabit %10 komisyon", "Aylık ücret yok", "Kendi fiyatını belirle"].map(
                (item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-accent-50 text-accent-700">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                )
              )}
            </ul>
          </div>

          <StorefrontPreview />
        </div>
      </section>

      <section className="py-16 sm:py-20" aria-labelledby="avantajlar-baslik">
        <div className="container-page">
          <SectionHeading
            eyebrow="Neden UZIO?"
            title="Mağazanı büyütmek için ihtiyacın olan her şey"
            description="Uzmanlığına odaklan; profil, hizmet, takvim ve kazanç yönetimini tek panelde topluyoruz."
            align="center"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-800">
                  <benefit.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-brand-950">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="komisyon"
        className="scroll-mt-28 border-y border-slate-100 bg-slate-50/70 py-16 sm:py-20"
        aria-labelledby="komisyon-baslik"
      >
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-accent-700">
              Şeffaf gelir modeli
            </p>
            <h2
              id="komisyon-baslik"
              className="text-balance text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl"
            >
              Sabit %10 komisyon. Gizli ücret yok.
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-slate-600 sm:text-base">
              UZIO&apos;da mağaza açmak ve hizmetlerini yayınlamak için aylık
              ücret ödemezsin. Platform yalnızca gerçekleşen her satıştan %10
              komisyon alır; kalan %90 senin kazancındır.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] text-slate-700">
              {[
                "Aylık ya da yıllık üyelik ücreti yok",
                "Komisyon yalnızca tamamlanan satışlardan kesilir",
                "Kendi fiyatını ve paketlerini sen belirlersin",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-100 text-accent-700">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-start gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Ödeme altyapısı henüz aktif değil. Komisyon ve kazanç tutarları
                örnek hesaplamalardır.
              </span>
            </p>
          </div>
          <CommissionCalculator />
        </div>
      </section>

      <section className="py-16 sm:py-20" aria-labelledby="baslangic-baslik">
        <div className="container-page">
          <SectionHeading
            eyebrow="Nasıl başlarsın?"
            title="Dört adımda mağazan yayında"
            description="Uzmanlığını paylaşman için ihtiyacın olan her şeyi basit tuttuk."
            align="center"
          />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <li
                key={step.number}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <span
                  className="text-3xl font-semibold tracking-tight text-slate-200"
                  aria-hidden="true"
                >
                  {step.number}
                </span>
                <h3 className="mt-2 text-base font-semibold text-brand-950">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="border-y border-slate-100 bg-slate-50/70 py-16 sm:py-20"
        aria-labelledby="uzman-sss-baslik"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="SSS"
            title="Uzmanlar için sıkça sorulan sorular"
            align="center"
          />
          <div className="mx-auto max-w-3xl">
            <FaqAccordion items={expertFaqs} />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20" aria-labelledby="uzman-son-cta">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-slate-200/80 bg-brand-50/60 p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2
                id="uzman-son-cta"
                className="text-balance text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl"
              >
                Uzmanlığını UZIO&apos;da büyütmeye hazır mısın?
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Uzman kayıt formunu şimdi doldurabilir, mağazanın nasıl
                görüneceğini örnek bir uzman profili üzerinden
                inceleyebilirsin.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Kayıt ve ödeme altyapısı henüz aktif değil;{" "}
                <Link
                  href="/uzman/selin-aydin"
                  className="font-medium text-brand-800 underline underline-offset-2 hover:text-brand-950"
                >
                  örnek uzman profilini
                </Link>{" "}
                inceleyebilirsin.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <ButtonLink href="/kayit?rol=uzman" variant="primary" size="md">
                Uzman olarak kayıt ol
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/uzman-paneli" variant="outline" size="md">
                Uzman panelini gör
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
