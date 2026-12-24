import type { Metadata } from "next";
import { connection } from "next/server";
import { Users } from "lucide-react";
import { ExpertsExplorer, type ExplorerItem } from "@/components/experts/ExpertsExplorer";
import type { CategoryOption } from "@/components/experts/FilterSidebar";
import { categories, getCategory } from "@/lib/data/categories";
import { getAllPublicExperts } from "@/lib/experts.server";
import { getExpertPhotoUrl } from "@/lib/photos.server";
import { getServicesByExpertAny } from "@/lib/services.server";

export const metadata: Metadata = {
  title: "Uzmanları keşfet",
  description:
    "Kategori, fiyat ve puan filtreleriyle sana en uygun uzmanı bul. Uzman profillerini incele, hizmetleri ve fiyatları karşılaştır.",
  alternates: {
    canonical: "/uzmanlar",
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function UzmanlarPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const q = firstValue(params.q);
  const kategori = firstValue(params.kategori);
  const fiyat = firstValue(params.fiyat);
  const puanRaw = firstValue(params.puan);
  const puan = puanRaw ? Number(puanRaw) : undefined;

  let publicExperts: Awaited<ReturnType<typeof getAllPublicExperts>> = [];
  const items: ExplorerItem[] = [];
  try {
    publicExperts = await getAllPublicExperts();
    for (const expert of publicExperts) {
      const services = await getServicesByExpertAny(expert.slug);
      const startingPrice =
        services.length > 0 ? Math.min(...services.map((service) => service.price)) : 0;
      items.push({
        expert,
        categoryName: getCategory(expert.category)?.name ?? expert.category,
        startingPrice,
        serviceText: services
          .map((service) => `${service.title} ${service.summary}`)
          .join(" "),
        photo: (await getExpertPhotoUrl(expert.slug)) ?? null,
      });
    }
  } catch (error) {
    console.error("[uzmanlar] uzmanlar okunamadı", error);
  }

  const categoryOptions: CategoryOption[] = categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    count: publicExperts.filter((expert) => expert.category === category.slug).length,
  }));

  const selectedCategory = categories.find((c) => c.slug === kategori);

  return (
    <main id="main-content" className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="container-page py-10 sm:py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-800">
                <Users className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
                Uzman keşfet
              </p>
              <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl">
                {selectedCategory
                  ? `${selectedCategory.name} uzmanları`
                  : "Sana uygun uzmanı bul"}
              </h1>
              <p className="mt-3 text-pretty text-[15px] leading-relaxed text-slate-600 sm:text-base">
                {selectedCategory
                  ? selectedCategory.description
                  : "Uzmanları incele, hizmetlerini ve fiyatlarını karşılaştır. Arama ve filtrelerle aradığın uzmana dakikalar içinde ulaş."}
              </p>
            </div>
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-brand-950">
                {publicExperts.length}
              </span>{" "}
              uzman · {categories.length} kategori
            </p>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-10" aria-label="Uzman arama ve sonuçlar">
        <div className="container-page">
          <ExpertsExplorer
            items={items}
            categoryOptions={categoryOptions}
            initialQuery={q}
            initialCategory={kategori}
            initialPrice={fiyat}
            initialMinRating={
              puan !== undefined && Number.isFinite(puan) ? puan : undefined
            }
          />
        </div>
      </section>
    </main>
  );
}
