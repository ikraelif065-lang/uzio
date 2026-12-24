import Link from "next/link";
import { ArrowRight, BadgeCheck, Briefcase, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RatingStars } from "@/components/ui/RatingStars";
import { getCategory } from "@/lib/data/categories";
import { getExpertPhoto } from "@/lib/data/experts";
import { getStartingPrice } from "@/lib/data/services";
import type { Expert } from "@/lib/types";
import { cn, formatRating } from "@/lib/utils";

export function ExpertCard({
  expert,
  startingPrice: startingPriceProp,
  photo,
  className,
}: {
  expert: Expert;
  startingPrice?: number;
  photo?: string | null;
  className?: string;
}) {
  const category = getCategory(expert.category);
  const startingPrice = startingPriceProp ?? getStartingPrice(expert.slug);
  const href = `/uzman/${expert.slug}`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift group-focus-within:ring-2 group-focus-within:ring-brand-600 group-focus-within:ring-offset-2",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar
          name={expert.name}
          tone={expert.tone}
          size="lg"
          src={photo ?? getExpertPhoto(expert.slug)}
        />
        <div className="min-w-0">
          <h3 className="flex items-center gap-1.5 text-[15px] font-semibold text-brand-950">
            <Link
              href={href}
              className="truncate after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
            >
              {expert.name}
            </Link>
            {expert.verified ? (
              <BadgeCheck
                className="h-4 w-4 shrink-0 text-accent-600"
                role="img"
                aria-label="Doğrulanmış uzman"
              />
            ) : null}
          </h3>
          <p className="truncate text-sm text-slate-600">{expert.title}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        {expert.reviewCount > 0 ? (
          <span className="inline-flex items-center gap-1.5 text-sm">
            <RatingStars rating={expert.rating} />
            <span className="font-medium text-brand-950">
              {formatRating(expert.rating)}
            </span>
            <span className="text-xs text-slate-500">
              ({expert.reviewCount})
            </span>
          </span>
        ) : (
          <span className="text-xs text-slate-500">Yeni uzman</span>
        )}
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
          {category.name}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
          {expert.location}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Briefcase className="h-4 w-4 text-slate-400" aria-hidden="true" />
          {expert.experienceYears} yıl deneyim
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {expert.skills.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">
            {startingPrice > 0 ? "Başlangıç fiyatı" : "Hizmet durumu"}
          </p>
          {startingPrice > 0 ? (
            <PriceDisplay amount={startingPrice} />
          ) : (
            <p className="text-sm font-medium text-slate-500">Henüz hizmet yok</p>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-800 transition-transform duration-300 group-hover:translate-x-0.5">
          Profili incele
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
