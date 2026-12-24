import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowRight, Compass } from "lucide-react";
import { CategoryCard } from "@/components/cards/CategoryCard";
import { ButtonLink } from "@/components/ui/Button";
import { categories } from "@/lib/data/categories";
import { experts } from "@/lib/data/experts";
import { services } from "@/lib/data/services";
import { getAllPublicExperts } from "@/lib/experts.server";
import { listDbServices } from "@/lib/services.server";

export const metadata: Metadata = {
  title: "Kategoriler",
  description:
    "Özel ders, yabancı dil, tasarım, yazılım, kariyer, spor, müzik ve danışmanlık kategorilerinde uzmanları keşfet.",
  alternates: {
    canonical: "/kategoriler",
  },
};

export default async function KategorilerPage() {
  await connection();
  let publicExperts: Awaited<ReturnType<typeof getAllPublicExperts>> = experts;
  let dbServices: Awaited<ReturnType<typeof listDbServices>> = [];
  try {
    publicExperts = await getAllPublicExperts();
    dbServices = await listDbServices();
  } catch (error) {
    console.error("[kategoriler] veriler okunamadı", error);
  }

  return (
    <main id="main-content" className="bg-white">
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-brand-50 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_at_top,black_15%,transparent_70%)]"
        />
        <div className="container-page relative py-12 sm:py-16">
          <div className="max-w-2xl animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-800">
              <Compass className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              Kategoriler
            </p>
            <h1 className="mt-5 text-balance text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl lg:text-[2.75rem]">
              Hangi konuda desteğe ihtiyacın var?
            </h1>
            <p className="mt-4 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
              Sekiz farklı alanda deneyimli uzmanlar seni bekliyor. Bir kategori
              seç, uzmanları incele ve fiyatları karşılaştır.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16" aria-label="Kategori listesi">
        <div className="container-page">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.slug}
                category={category}
                description={category.description}
                expertCount={
                  publicExperts.filter((expert) => expert.category === category.slug)
                    .length
                }
                serviceCount={
                  services.filter(
                    (service) => service.category === category.slug
                  ).length +
                  dbServices.filter((service) => service.category === category.slug)
                    .length
                }
                className="p-6"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-20" aria-labelledby="kategori-cta-baslik">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-slate-200/80 bg-slate-50/70 p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2
                id="kategori-cta-baslik"
                className="text-2xl font-semibold tracking-tight text-brand-950"
              >
                Aradığın uzmanı kategoriler arasında mı arıyorsun?
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                Uzman keşfet sayfasında isim, hizmet veya beceriye göre arama
                yapabilir; kategori, fiyat ve puan filtrelerini birlikte
                kullanabilirsin.
              </p>
            </div>
            <ButtonLink href="/uzmanlar" variant="primary" size="md">
              Uzmanları keşfet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
