import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedExperts } from "@/components/home/FeaturedExperts";
import { PopularServices } from "@/components/home/PopularServices";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ExpertCTA } from "@/components/home/ExpertCTA";
import { TrustSection } from "@/components/home/TrustSection";
import { FaqAccordion } from "@/components/home/FaqAccordion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { faqs } from "@/lib/data/faqs";

export const metadata: Metadata = {
  title: {
    absolute: "UZIO — Aradığın uzman, tek tık uzağında.",
  },
  description:
    "İhtiyacına uygun uzmanları keşfet, hizmetlerini incele ve hemen randevunu oluştur. Özel ders, yabancı dil, tasarım, yazılım, kariyer, spor, müzik ve danışmanlık uzmanları UZIO'da.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <main id="main-content">
      <Hero />
      <CategoryGrid />
      <FeaturedExperts />
      <PopularServices />
      <HowItWorks />
      <ExpertCTA />
      <TrustSection />
      <section
        id="sss"
        className="scroll-mt-28 border-t border-slate-100 bg-slate-50/70 py-16 sm:py-20"
        aria-labelledby="sss-baslik"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="SSS"
            title="Sıkça sorulan sorular"
            description="UZIO hakkında merak ettiklerin. Başka soruların varsa uzman keşfet sayfasından başlayabilirsin."
            align="center"
          />
          <div className="mx-auto max-w-3xl">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>
    </main>
  );
}
