import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Check,
  Clock,
  Info,
  MonitorSmartphone,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { RatingStars } from "@/components/ui/RatingStars";
import { ServicePurchasePanel } from "@/components/services/ServicePurchasePanel";
import { TrackServiceView } from "@/components/marketing/TrackServiceView";
import { getCategory } from "@/lib/data/categories";
import { services } from "@/lib/data/services";
import { getExpertPhotoUrl } from "@/lib/photos.server";
import { getExpertAny } from "@/lib/experts.server";
import { getServiceAny } from "@/lib/services.server";
import { formatDuration, formatRating } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceAny(slug);
  if (!service) {
    return { title: "Hizmet bulunamadı" };
  }
  const expert = await getExpertAny(service.expertSlug);
  return {
    title: service.title,
    description: `${service.summary} ${
      expert ? `${expert.name} (${expert.title}) tarafından sunuluyor.` : ""
    }`.trim(),
    alternates: {
      canonical: `/hizmet/${service.slug}`,
    },
    openGraph: {
      title: `${service.title} | UZIO`,
      description: service.summary,
      url: `/hizmet/${service.slug}`,
    },
  };
}

export default async function HizmetDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const service = await getServiceAny(slug);
  if (!service) notFound();

  const expert = await getExpertAny(service.expertSlug);
  if (!expert) notFound();
  const photo = await getExpertPhotoUrl(expert.slug);

  const category = getCategory(service.category);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: category.name,
    areaServed: "TR",
    provider: {
      "@type": "Person",
      name: expert.name,
      jobTitle: expert.title,
    },
    offers: {
      "@type": "Offer",
      price: service.price,
      priceCurrency: "TRY",
    },
  };

  return (
    <main id="main-content" className="bg-white">
      <TrackServiceView
        serviceSlug={service.slug}
        expertSlug={expert.slug}
        category={service.category}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-page py-8 lg:py-10">
        <Breadcrumbs
          items={[
            { label: "Uzmanlar", href: "/uzmanlar" },
            { label: expert.name, href: `/uzman/${expert.slug}` },
            { label: service.title },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-8">
            <header>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/uzmanlar?kategori=${category.slug}`}
                  className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  {category.name}
                </Link>
                {service.popular ? (
                  <span className="rounded-full bg-accent-50 px-2.5 py-1 text-xs font-medium text-accent-700">
                    Popüler hizmet
                  </span>
                ) : null}
              </div>

              <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl">
                {service.title}
              </h1>
              <p className="mt-3 max-w-2xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
                {service.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {formatDuration(service.durationMin)} / seans
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MonitorSmartphone
                    className="h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  {service.format}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <RatingStars rating={service.rating} size="xs" />
                  <span className="font-semibold text-brand-950">
                    {formatRating(service.rating)}
                  </span>
                  <span className="text-slate-500">
                    ({service.reviewCount} değerlendirme)
                  </span>
                </span>
              </div>
            </header>

            <section
              aria-labelledby="hizmet-hakkinda"
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
            >
              <h2
                id="hizmet-hakkinda"
                className="text-lg font-semibold tracking-tight text-brand-950"
              >
                Hizmet hakkında
              </h2>
              <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-slate-600">
                {service.description.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <h3 className="mt-7 text-sm font-semibold text-brand-950">
                Bu hizmete dahil olanlar
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {service.includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50/80 px-3.5 py-3 text-sm text-slate-700"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="uzman-baslik"
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
            >
              <h2
                id="uzman-baslik"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
              >
                Hizmeti sunan uzman
              </h2>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Link
                  href={`/uzman/${expert.slug}`}
                  className="group flex items-center gap-3.5 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <Avatar
                    name={expert.name}
                    tone={expert.tone}
                    size="lg"
                    src={photo}
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-base font-semibold text-brand-950 group-hover:text-brand-800">
                      {expert.name}
                      {expert.verified ? (
                        <BadgeCheck
                          className="h-4 w-4 text-accent-600"
                          role="img"
                          aria-label="Doğrulanmış uzman"
                        />
                      ) : null}
                    </p>
                    <p className="text-sm text-slate-600">{expert.title}</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <RatingStars rating={expert.rating} size="xs" />
                      <span className="font-medium text-brand-950">
                        {formatRating(expert.rating)}
                      </span>
                      <span>({expert.reviewCount} değerlendirme)</span>
                    </p>
                  </div>
                </Link>
                <ButtonLink
                  href={`/uzman/${expert.slug}`}
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                >
                  Profili gör
                </ButtonLink>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {expert.shortBio}
              </p>
            </section>

            <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3.5 text-xs leading-relaxed text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                Paketler ve fiyatlar örnek verilerdir. Ödeme ve randevu
                altyapısı henüz aktif olmadığı için satın alma işlemi bu
                sürümde tamamlanamaz.
              </span>
            </div>
          </div>

          <aside className="min-w-0">
            <ServicePurchasePanel service={service} />
          </aside>
        </div>
      </div>
    </main>
  );
}
