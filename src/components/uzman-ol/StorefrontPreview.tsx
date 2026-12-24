import { BadgeCheck, Star } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { getExpert, getExpertPhoto } from "@/lib/data/experts";
import { getServicesByExpert } from "@/lib/data/services";
import { formatDuration, formatPrice, formatRating } from "@/lib/utils";

export function StorefrontPreview() {
  const expert = getExpert("selin-aydin");
  if (!expert) return null;
  const expertServices = getServicesByExpert(expert.slug);

  return (
    <div
      className="relative mx-auto w-full max-w-md"
      role="img"
      aria-label="Örnek UZIO uzman mağazası önizlemesi"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-4 translate-y-5 rounded-[2rem] bg-brand-950 bg-grid"
      />
      <div
        aria-hidden="true"
        className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-white shadow-lift"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </span>
          <span className="mx-auto rounded-lg bg-white px-3 py-1 text-[11px] text-slate-500 ring-1 ring-slate-200">
            uzio.com.tr/uzman/{expert.slug}
          </span>
        </div>

        <div className="h-20 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 bg-grid" />

        <div className="px-5 pb-6 sm:px-6">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <Avatar
              name={expert.name}
              tone={expert.tone}
              size="lg"
              src={getExpertPhoto(expert.slug)}
              className="ring-4 ring-white"
            />
            <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-[11px] font-semibold text-accent-700">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Doğrulanmış uzman
            </span>
          </div>

          <p className="mt-3 text-lg font-semibold tracking-tight text-brand-950">
            {expert.name}
          </p>
          <p className="text-sm text-slate-600">{expert.title}</p>

          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-semibold text-brand-950">
              {formatRating(expert.rating)}
            </span>
            <span>· {expert.reviewCount} değerlendirme</span>
          </p>

          <div className="mt-4 space-y-2">
            {expertServices.map((service) => (
              <div
                key={service.slug}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-brand-950">
                    {service.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-500">
                    {formatDuration(service.durationMin)} · {service.format}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-brand-950">
                  {formatPrice(service.price)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 h-10 rounded-xl bg-brand-900 text-center text-sm font-medium leading-10 text-white">
            Randevu oluştur
          </div>
        </div>
      </div>
    </div>
  );
}
