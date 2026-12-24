import { ArrowRight } from "lucide-react";
import { CategoryCard } from "@/components/cards/CategoryCard";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categories } from "@/lib/data/categories";
import { experts } from "@/lib/data/experts";
import { services } from "@/lib/data/services";

export function CategoryGrid() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="kategoriler-baslik">
      <div className="container-page">
        <SectionHeading
          eyebrow="Keşfet"
          title="Popüler kategoriler"
          description="İhtiyacın olan alanı seç, sana en uygun uzmanları gör ve fiyatları karşılaştır."
          action={
            <ButtonLink href="/kategoriler" variant="outline" size="sm">
              Tüm kategoriler
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
              expertCount={
                experts.filter((expert) => expert.category === category.slug)
                  .length
              }
              serviceCount={
                services.filter((service) => service.category === category.slug)
                  .length
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
