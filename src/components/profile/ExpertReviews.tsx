"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { RatingStars } from "@/components/ui/RatingStars";
import type { AvatarTone } from "@/lib/types";
import { formatRating, getDateParts } from "@/lib/utils";

interface ReviewItem {
  id: string;
  author: string;
  tone: AvatarTone;
  rating: number;
  date: string;
  comment: string;
  serviceSlug?: string;
}

interface ServiceRef {
  slug: string;
  title: string;
}

export function ExpertReviews({
  expertSlug,
  services,
  fallbackRating,
  fallbackCount,
}: {
  expertSlug: string;
  services: ServiceRef[];
  fallbackRating: number;
  fallbackCount: number;
}) {
  const [reviews, setReviews] = useState<ReviewItem[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/experts/${encodeURIComponent(expertSlug)}/reviews`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { ok?: boolean; reviews?: ReviewItem[] }) => {
        if (cancelled) return;
        if (data.ok && Array.isArray(data.reviews)) setReviews(data.reviews);
        else setError(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [expertSlug]);

  const list = reviews ?? [];
  const count = list.length + Math.max(0, fallbackCount - 0) || fallbackCount;
  const avg =
    list.length > 0
      ? list.reduce((sum, item) => sum + item.rating, 0) / list.length
      : fallbackRating;

  return (
    <section
      id="yorumlar"
      aria-labelledby="yorumlar-baslik"
      className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="yorumlar-baslik" className="text-lg font-semibold tracking-tight text-brand-950">
          Değerlendirmeler
          <span className="ml-2 text-sm font-normal text-slate-500">
            {reviews === null ? "" : `(${count})`}
          </span>
        </h2>
        {fallbackRating > 0 || list.length > 0 ? (
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-2.5">
            <span className="text-2xl font-semibold tracking-tight text-brand-950">
              {formatRating(avg)}
            </span>
            <div>
              <RatingStars rating={avg} />
              <p className="mt-0.5 text-xs text-slate-500">{fallbackCount} değerlendirme</p>
            </div>
          </div>
        ) : null}
      </div>

      {error ? (
        <p className="mt-5 text-sm text-slate-500">
          Değerlendirmeler şu an yüklenemedi. Lütfen daha sonra tekrar dene.
        </p>
      ) : reviews === null ? (
        <div className="mt-6 space-y-4" aria-hidden="true">
          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200/70" />
          <div className="h-3 w-full animate-pulse rounded bg-slate-200/70" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200/70" />
        </div>
      ) : list.length === 0 ? (
        <p className="mt-5 text-sm text-slate-500">
          Bu uzman için henüz değerlendirme bulunmuyor. Tamamlanan görüşmelerden
          sonra müşteri yorumları burada görünür.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-slate-100">
          {list.map((review) => {
            const reviewService = services.find((service) => service.slug === review.serviceSlug);
            return (
              <li key={review.id} className="py-5 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3.5">
                  <Avatar name={review.author} tone={review.tone} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <p className="text-sm font-semibold text-brand-950">{review.author}</p>
                      <span className="text-xs text-slate-400">{getDateParts(review.date).full}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <RatingStars rating={review.rating} size="xs" />
                      <span className="text-xs font-medium text-brand-950">
                        {formatRating(review.rating)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{review.comment}</p>
                    {reviewService ? (
                      <Link
                        href={`/hizmet/${reviewService.slug}`}
                        className="mt-2.5 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                      >
                        {reviewService.title}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {fallbackCount > 0 && list.length > 0 ? (
        <p className="mt-4 text-xs text-slate-400">
          Not: Örnek değerlendirmeler ve gerçek müşteri yorumları birlikte gösterilir.
        </p>
      ) : null}
    </section>
  );
}
