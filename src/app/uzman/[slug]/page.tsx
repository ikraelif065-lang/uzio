import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarCheck,
  Clock,
  FileCheck2,
  GraduationCap,
  Info,
  Languages,
  MapPin,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Avatar } from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RatingStars } from "@/components/ui/RatingStars";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { AvailabilityBooking } from "@/components/profile/AvailabilityBooking";
import { ExpertReviews } from "@/components/profile/ExpertReviews";
import { FavoriteButton } from "@/components/profile/FavoriteButton";
import { ReferralShare } from "@/components/marketing/ReferralShare";
import { getCategory } from "@/lib/data/categories";
import { experts } from "@/lib/data/experts";
import { getExpertPhotoUrl } from "@/lib/photos.server";
import { getExpertAny } from "@/lib/experts.server";
import { getServicesByExpertAny } from "@/lib/services.server";
import { formatDuration, formatRating } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return experts.map((expert) => ({ slug: expert.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const expert = await getExpertAny(slug);
  if (!expert) {
    return { title: "Uzman bulunamadı" };
  }
  const category = getCategory(expert.category);
  return {
    title: `${expert.name} — ${expert.title}`,
    description: `${expert.name}, ${category.name} kategorisinde ${expert.location} konumunda hizmet veriyor. ${expert.shortBio}`,
    alternates: {
      canonical: `/uzman/${expert.slug}`,
    },
    openGraph: {
      title: `${expert.name} — ${expert.title} | UZIO`,
      description: expert.shortBio,
      url: `/uzman/${expert.slug}`,
    },
  };
}

export default async function UzmanProfilePage({ params }: { params: Params }) {
  const { slug } = await params;
  const expert = await getExpertAny(slug);
  if (!expert) notFound();

  const category = getCategory(expert.category);
  const expertServices = await getServicesByExpertAny(expert.slug);
  const startingPrice =
    expertServices.length > 0
      ? Math.min(...expertServices.map((service) => service.price))
      : 0;
  const bookingServices = expertServices.map((service) => ({
    slug: service.slug,
    title: service.title,
    price: service.price,
  }));
  const photo = await getExpertPhotoUrl(expert.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: expert.name,
    jobTitle: expert.title,
    description: expert.shortBio,
    knowsAbout: expert.skills,
    address: {
      "@type": "PostalAddress",
      addressLocality: expert.location,
      addressCountry: "TR",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: expert.rating,
      reviewCount: expert.reviewCount,
      bestRating: 5,
    },
  };

  return (
    <main id="main-content" className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-page py-8 lg:py-10">
        <Breadcrumbs
          items={[
            { label: "Uzmanlar", href: "/uzmanlar" },
            {
              label: category.name,
              href: `/uzmanlar?kategori=${category.slug}`,
            },
            { label: expert.name },
          ]}
        />

        <header className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <Avatar
                name={expert.name}
                tone={expert.tone}
                size="xl"
                src={photo}
                priority
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">
                    {expert.name}
                  </h1>
                  {expert.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Doğrulanmış
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                      Doğrulama bekliyor
                    </span>
                  )}
                </div>
                <p className="mt-1 text-base text-slate-600">{expert.title}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                  <Link
                    href={`/uzmanlar?kategori=${category.slug}`}
                    className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                  >
                    {category.name}
                  </Link>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {expert.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {expert.experienceYears} yıl deneyim
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    Yanıt süresi: {expert.responseTime}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                  {expert.rating > 0 ? (
                    <>
                      <RatingStars rating={expert.rating} size="md" />
                      <span className="font-semibold text-brand-950">
                        {formatRating(expert.rating)}
                      </span>
                      <span className="text-slate-500">
                        · {expert.reviewCount} değerlendirme ·{" "}
                        {expert.completedBookings}+ tamamlanan görüşme
                      </span>
                    </>
                  ) : (
                    <span className="text-slate-500">Henüz değerlendirme yok</span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {expert.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full shrink-0 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:w-64">
              <p className="text-xs text-slate-500">Seanslar</p>
              <div className="mt-1">
                {startingPrice > 0 ? (
                  <PriceDisplay amount={startingPrice} size="lg" suffix="başlangıç" />
                ) : (
                  <p className="text-sm font-medium text-slate-600">
                    Henüz yayında hizmet yok
                  </p>
                )}
              </div>
              <ButtonLink
                href="#musaitlik"
                variant="primary"
                size="md"
                className="mt-4 w-full"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                Randevu oluştur
              </ButtonLink>
              <ButtonLink
                href="#hizmetler"
                variant="outline"
                size="md"
                className="mt-2 w-full"
              >
                Hizmetleri gör
              </ButtonLink>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
                Randevu oluşturmak için giriş yapman gerekir. Ödeme geliştirme
                ortamında test modundadır.
              </p>
            </div>
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-8">
            <section
              aria-labelledby="hakkimda-baslik"
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
            >
              <h2
                id="hakkimda-baslik"
                className="text-lg font-semibold tracking-tight text-brand-950"
              >
                Hakkında
              </h2>
              <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-slate-600">
                {expert.bio.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.1em] text-slate-400">
                    Konuşulan diller
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-1.5 text-sm text-brand-950">
                    <Languages className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {expert.languages.join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.1em] text-slate-400">
                    Üyelik
                  </dt>
                  <dd className="mt-1.5 text-sm text-brand-950">
                    {expert.memberSince}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.1em] text-slate-400">
                    Tamamlanan görüşme
                  </dt>
                  <dd className="mt-1.5 text-sm text-brand-950">
                    {expert.completedBookings}+
                  </dd>
                </div>
              </dl>
            </section>

            <section
              aria-labelledby="deneyim-baslik"
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
            >
              <h2
                id="deneyim-baslik"
                className="text-lg font-semibold tracking-tight text-brand-950"
              >
                Deneyim ve eğitim
              </h2>
              <div className="mt-5 grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Deneyim
                  </h3>
                  <ol className="mt-4 space-y-5 border-l border-slate-200 pl-4">
                    {expert.experience.map((item) => (
                      <li key={`${item.role}-${item.organization}`} className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-800 ring-1 ring-brand-200"
                        />
                        <p className="text-sm font-semibold text-brand-950">
                          {item.role}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-600">
                          {item.organization} · {item.period}
                        </p>
                        {item.description ? (
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                            {item.description}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Eğitim
                  </h3>
                  <ul className="mt-4 space-y-4">
                    {expert.education.map((item) => (
                      <li key={`${item.school}-${item.degree}`} className="flex gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                          <GraduationCap className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-brand-950">
                            {item.degree}
                          </p>
                          <p className="mt-0.5 text-sm text-slate-600">
                            {item.school} · {item.period}
                          </p>
                          {expert.verified ? (
                            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-accent-50 px-2 py-0.5 text-[11px] font-semibold text-accent-700">
                              <FileCheck2 className="h-3 w-3" aria-hidden="true" />
                              Belge doğrulandı
                            </span>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Diploma ve sertifika belgeleri UZIO ekibi tarafından
                    incelenir. Belgelerin aslı profilde paylaşılmaz; yalnızca
                    doğrulama bilgisi görünür.
                  </p>
                </div>
              </div>
            </section>

            <section
              id="hizmetler"
              aria-labelledby="hizmetler-baslik"
              className="scroll-mt-28"
            >
              <div className="mb-4 flex items-end justify-between gap-4">
                <h2
                  id="hizmetler-baslik"
                  className="text-lg font-semibold tracking-tight text-brand-950 sm:text-xl"
                >
                  Hizmetler
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    ({expertServices.length})
                  </span>
                </h2>
                <Link
                  href={`/uzmanlar?kategori=${category.slug}`}
                  className="hidden rounded-lg text-sm font-medium text-brand-800 transition-colors hover:text-brand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 sm:inline-flex sm:items-center sm:gap-1"
                >
                  Benzer uzmanlar
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              {expertServices.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {expertServices.map((service) => (
                    <ServiceCard key={service.slug} service={service} expert={expert} photo={photo} />
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                  Bu uzmanın henüz yayında hizmeti bulunmuyor.
                </p>
              )}
            </section>

            <ExpertReviews
              expertSlug={expert.slug}
              services={expertServices.map((service) => ({ slug: service.slug, title: service.title }))}
              fallbackRating={expert.rating}
              fallbackCount={expert.reviewCount}
            />
          </div>

          <aside className="min-w-0 space-y-6 lg:sticky lg:top-28 lg:self-start">
                        <AvailabilityBooking
              expertName={expert.name}
              expertSlug={expert.slug}
              category={expert.category}
              services={bookingServices}
            />

            <FavoriteButton expertSlug={expert.slug} />

            <ReferralShare expertSlug={expert.slug} />

            <div className="rounded-3xl border border-slate-200/80 bg-slate-50/70 p-5">
              <p className="text-sm font-semibold text-brand-950">
                İlk görüşme nasıl geçer?
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
                  İhtiyaçlarını ve hedeflerini birlikte netleştirirsiniz.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
                  Görüşme süresi hizmet detayında belirtilir (
                  {formatDuration(expertServices[0]?.durationMin ?? 60)} civarı).
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" aria-hidden="true" />
                  Sonraki adımlar için kısa bir yol haritası çıkarılır.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}