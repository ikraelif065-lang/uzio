import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { RatingStars } from "@/components/ui/RatingStars";
import { getCategory } from "@/lib/data/categories";
import { getExpert, getExpertPhoto } from "@/lib/data/experts";
import type { Expert, Service } from "@/lib/types";
import { cn, formatDuration } from "@/lib/utils";

export function ServiceCard({
  service,
  expert: expertProp,
  photo,
  className,
}: {
  service: Service;
  expert?: Expert;
  photo?: string | null;
  className?: string;
}) {
  const expert = expertProp ?? getExpert(service.expertSlug);
  if (!expert) return null;

  const category = getCategory(service.category);
  const href = `/hizmet/${service.slug}`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift group-focus-within:ring-2 group-focus-within:ring-brand-600 group-focus-within:ring-offset-2",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
          {category.name}
        </span>
        {service.reviewCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <RatingStars rating={service.rating} size="xs" />
            <span className="font-medium text-brand-950">
              {service.rating.toFixed(1).replace(".", ",")}
            </span>
            <span>({service.reviewCount})</span>
          </span>
        ) : null}
      </div>

      <h3 className="mt-3 text-base font-semibold leading-snug text-brand-950">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
        >
          {service.title}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {service.summary}
      </p>

      <div className="mt-4 flex items-center gap-2.5">
        <Avatar
          name={expert.name}
          tone={expert.tone}
          size="sm"
          src={photo ?? getExpertPhoto(expert.slug)}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-brand-950">
            {expert.name}
          </p>
          <p className="truncate text-xs text-slate-500">{expert.title}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDuration(service.durationMin)}
        </span>
        <span aria-hidden="true">·</span>
        <span>{service.format}</span>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-500">Başlangıç fiyatı</p>
          <PriceDisplay amount={service.price} />
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-800 transition-transform duration-300 group-hover:translate-x-0.5">
          Detayları gör
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
