import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { RatingStars } from "@/components/ui/RatingStars";
import { SearchBar } from "@/components/ui/SearchBar";
import { HeroVisual } from "@/components/home/HeroVisual";
import { experts } from "@/lib/data/experts";
import { services } from "@/lib/data/services";
import { formatRating } from "@/lib/utils";

const popularSearches = [
  { label: "Matematik özel ders", q: "matematik" },
  { label: "İngilizce konuşma", q: "İngilizce" },
  { label: "Psikolog", q: "psikolog" },
  { label: "UI/UX tasarım", q: "UI/UX" },
  { label: "Fitness koçluğu", q: "fitness" },
];

export function Hero() {
  const averageRating =
    experts.reduce((sum, expert) => sum + expert.rating, 0) / experts.length;
  const avatarExperts = experts.slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-grid-light [mask-image:radial-gradient(ellipse_at_top,black_15%,transparent_70%)]" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent-100/60 blur-3xl" />
        <div className="absolute -left-32 top-24 h-80 w-80 rounded-full bg-brand-100/60 blur-3xl" />
      </div>

      <div className="container-page relative grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-800 shadow-[0_1px_2px_rgba(11,31,58,0.04)] backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
            Türkiye&apos;nin hizmet pazaryeri
          </p>

          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.1] tracking-tight text-brand-950 sm:text-5xl lg:text-[3.5rem]">
            Aradığın uzman,{" "}
            <span className="relative inline-block">
              tek tık uzağında.
              <svg
                className="absolute -bottom-2 left-0 h-2.5 w-full text-accent-400"
                viewBox="0 0 220 10"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 7C55 1.5 165 1.5 217 6"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
            İhtiyacına uygun uzmanları keşfet, hizmetlerini incele ve hemen
            randevunu oluştur.
          </p>

          <SearchBar size="lg" className="mt-7 max-w-xl" />

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Popüler:</span>
            {popularSearches.map((item) => (
              <Link
                key={item.q}
                href={`/uzmanlar?q=${encodeURIComponent(item.q)}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex -space-x-2.5" aria-hidden="true">
              {avatarExperts.map((expert) => (
                <Avatar
                  key={expert.slug}
                  name={expert.name}
                  tone={expert.tone}
                  size="sm"
                  src={`/experts/${expert.slug}.jpg`}
                  className="ring-2 ring-white"
                />
              ))}
            </div>
            <div className="text-sm">
              <div className="flex items-center gap-2">
                <RatingStars rating={averageRating} size="xs" />
                <span className="font-semibold text-brand-950">
                  {formatRating(Number(averageRating.toFixed(1)))} ortalama puan
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {experts.length} uzman · {services.length} hizmet ·{" "}
                {new Set(experts.map((expert) => expert.category)).size} kategori
              </p>
            </div>
          </div>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}
