import { ArrowRight } from "lucide-react";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPopularServices } from "@/lib/data/services";

export function PopularServices() {
  const popular = getPopularServices().slice(0, 6);

  return (
    <section
      id="populer-hizmetler"
      className="scroll-mt-28 py-16 sm:py-20"
      aria-labelledby="hizmetler-baslik"
    >
      <div className="container-page">
        <SectionHeading
          eyebrow="Hizmetler"
          title="Popüler hizmetler"
          description="Kullanıcıların en çok ilgi gösterdiği hizmetleri keşfet. Tek seans veya çok seanslı paketler arasından seçim yapabilirsin."
          action={
            <ButtonLink href="/uzmanlar" variant="outline" size="sm">
              Uzmanları keşfet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
