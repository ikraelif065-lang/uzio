import { ArrowRight } from "lucide-react";
import { ExpertCard } from "@/components/cards/ExpertCard";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { experts } from "@/lib/data/experts";

export function FeaturedExperts() {
  const featured = [...experts]
    .sort(
      (a, b) =>
        b.rating * 100 +
        Math.log(b.reviewCount + 1) * 12 -
        (a.rating * 100 + Math.log(a.reviewCount + 1) * 12)
    )
    .slice(0, 4);

  return (
    <section
      className="border-y border-slate-100 bg-slate-50/70 py-16 sm:py-20"
      aria-labelledby="uzmanlar-baslik"
    >
      <div className="container-page">
        <SectionHeading
          eyebrow="Öne çıkanlar"
          title="Öne çıkan uzmanlar"
          description="Yüksek puan alan, deneyimli ve doğrulanmış uzmanlarla tanış. Profillerini incele, hizmetlerini karşılaştır."
          action={
            <ButtonLink href="/uzmanlar" variant="outline" size="sm">
              Tüm uzmanlar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((expert) => (
            <ExpertCard key={expert.slug} expert={expert} />
          ))}
        </div>
      </div>
    </section>
  );
}
