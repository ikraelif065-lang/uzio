import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RatingStars } from "@/components/ui/RatingStars";
import { getCategory } from "@/lib/data/categories";
import { getExpert, getExpertPhoto } from "@/lib/data/experts";
import { getServicesByExpert } from "@/lib/data/services";
import { formatDuration, formatRating } from "@/lib/utils";

export function HeroVisual() {
  const expert = getExpert("zeynep-kaya");
  if (!expert) return null;

  const expertServices = getServicesByExpert(expert.slug).slice(0, 2);
  const category = getCategory(expert.category);

  return (
    <div className="relative mx-auto w-full max-w-[460px] animate-fade-up [animation-delay:120ms] lg:max-w-[480px]">
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-4 translate-y-5 rounded-[2rem] bg-brand-950 bg-grid"
      />
      <div className="relative rounded-[2rem] border border-slate-200/70 bg-white p-5 shadow-lift sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Öne çıkan uzman
          </p>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-[11px] font-semibold text-accent-700">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Doğrulanmış
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3.5">
          <Avatar
            name={expert.name}
            tone={expert.tone}
            size="lg"
            src={getExpertPhoto(expert.slug)}
            priority
          />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-brand-950">
              {expert.name}
            </p>
            <p className="truncate text-sm text-slate-600">{expert.title}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <RatingStars rating={expert.rating} size="xs" />
              <span className="font-medium text-brand-950">
                {formatRating(expert.rating)}
              </span>
              <span>({expert.reviewCount} değerlendirme)</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {[category.name, ...expert.skills.slice(0, 2)].map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
          {expertServices.map((service) => (
            <Link
              key={service.slug}
              href={`/hizmet/${service.slug}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition-colors hover:border-brand-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-brand-950">
                  {service.title}
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  {formatDuration(service.durationMin)} · {service.format}
                </span>
              </span>
              <PriceDisplay amount={service.price} size="sm" />
            </Link>
          ))}
        </div>

        <Link
          href={`/uzman/${expert.slug}`}
          className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-900 text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          Profilini incele
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="absolute -right-3 top-10 hidden items-center gap-2 rounded-2xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-lift sm:flex">
        <CalendarClock className="h-4 w-4 text-accent-600" aria-hidden="true" />
        <div className="text-xs">
          <p className="font-semibold text-brand-950">Müsaitlik takvimi</p>
          <p className="text-slate-500">Uzmanın uygun saatleri</p>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-2xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-lift sm:flex">
        <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
        <div className="text-xs">
          <p className="font-semibold text-brand-950">Şeffaf fiyat</p>
          <p className="text-slate-500">%10 sabit komisyon</p>
        </div>
      </div>
    </div>
  );
}
