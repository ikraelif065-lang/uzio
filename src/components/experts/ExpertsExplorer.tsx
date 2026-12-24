"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { ExpertCard } from "@/components/cards/ExpertCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  FilterSidebar,
  type CategoryOption,
  type FilterState,
} from "@/components/experts/FilterSidebar";
import {
  PRICE_RANGES,
  RATING_OPTIONS,
  SORT_OPTIONS,
} from "@/lib/constants";
import type { Expert, SortId } from "@/lib/types";
import { formatRating } from "@/lib/utils";

export interface ExplorerItem {
  expert: Expert;
  categoryName: string;
  startingPrice: number;
  serviceText: string;
  photo?: string | null;
}

function score(expertRating: number, reviewCount: number): number {
  return expertRating * 100 + Math.log(reviewCount + 1) * 12;
}

export function ExpertsExplorer({
  items,
  categoryOptions,
  initialQuery,
  initialCategory,
  initialPrice,
  initialMinRating,
}: {
  items: ExplorerItem[];
  categoryOptions: CategoryOption[];
  initialQuery?: string;
  initialCategory?: string;
  initialPrice?: string;
  initialMinRating?: number;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [category, setCategory] = useState(
    initialCategory && categoryOptions.some((c) => c.slug === initialCategory)
      ? initialCategory
      : "all"
  );
  const [price, setPrice] = useState(
    initialPrice && PRICE_RANGES.some((r) => r.id === initialPrice)
      ? initialPrice
      : "all"
  );
  const [minRating, setMinRating] = useState(
    initialMinRating && RATING_OPTIONS.some((r) => r.min === initialMinRating)
      ? initialMinRating
      : 0
  );
  const [sort, setSort] = useState<SortId>("recommended");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  const priceRange = PRICE_RANGES.find((range) => range.id === price) ?? PRICE_RANGES[0];

  const results = useMemo(() => {
    const tokens = query
      .trim()
      .toLocaleLowerCase("tr-TR")
      .split(/\s+/)
      .filter(Boolean);

    const list = items.filter((item) => {
      const expert = item.expert;
      if (category !== "all" && expert.category !== category) return false;
      if (item.startingPrice < priceRange.min || item.startingPrice > priceRange.max) {
        return false;
      }
      if (expert.rating < minRating) return false;

      if (tokens.length > 0) {
        const haystack = [
          expert.name,
          expert.title,
          item.categoryName,
          expert.location,
          expert.skills.join(" "),
          expert.shortBio,
          item.serviceText,
        ]
          .join(" ")
          .toLocaleLowerCase("tr-TR");
        if (!tokens.every((token) => haystack.includes(token))) return false;
      }

      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case "rating":
        sorted.sort(
          (a, b) =>
            b.expert.rating - a.expert.rating ||
            b.expert.reviewCount - a.expert.reviewCount
        );
        break;
      case "reviews":
        sorted.sort((a, b) => b.expert.reviewCount - a.expert.reviewCount);
        break;
      case "price-asc":
        sorted.sort((a, b) => a.startingPrice - b.startingPrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.startingPrice - a.startingPrice);
        break;
      default:
        sorted.sort(
          (a, b) =>
            score(b.expert.rating, b.expert.reviewCount) -
            score(a.expert.rating, a.expert.reviewCount)
        );
    }
    return sorted;
  }, [items, query, category, priceRange, minRating, sort]);

  const activeFilterCount =
    (category !== "all" ? 1 : 0) + (price !== "all" ? 1 : 0) + (minRating > 0 ? 1 : 0);
  const hasActiveState = activeFilterCount > 0 || query.trim() !== "";

  const filterValue: FilterState = { category, price, minRating };
  const handleFilterChange = (patch: Partial<FilterState>) => {
    if (patch.category !== undefined) setCategory(patch.category);
    if (patch.price !== undefined) setPrice(patch.price);
    if (patch.minRating !== undefined) setMinRating(patch.minRating);
  };
  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setPrice("all");
    setMinRating(0);
  };

  /* Keep the URL in sync so filtered views can be shared. */
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category !== "all") params.set("kategori", category);
    if (price !== "all") params.set("fiyat", price);
    if (minRating > 0) params.set("puan", String(minRating));
    const queryString = params.toString();
    window.history.replaceState(
      null,
      "",
      queryString ? `/uzmanlar?${queryString}` : "/uzmanlar"
    );
  }, [query, category, price, minRating]);

  /* Mobile filter drawer: scroll lock, escape, initial focus. */
  useEffect(() => {
    if (!filtersOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFiltersOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerCloseRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [filtersOpen]);

  const selectedCategory = categoryOptions.find((c) => c.slug === category);
  const selectedPriceRange = PRICE_RANGES.find((r) => r.id === price);

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:block" aria-label="Filtreler">
        <div className="sticky top-28 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
          <FilterSidebar
            categories={categoryOptions}
            value={filterValue}
            onChange={handleFilterChange}
            onReset={resetFilters}
          />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="expert-search" className="sr-only">
              Uzman ara
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="expert-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Uzman, hizmet veya beceri ara"
              autoComplete="off"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-brand-950 shadow-card transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-600/10 [&::-webkit-search-cancel-button]:hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-brand-900 shadow-card transition-colors hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 lg:hidden"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filtreler
              {activeFilterCount > 0 ? (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-900 px-1.5 text-[11px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            <div className="relative flex-1 sm:flex-none">
              <label htmlFor="expert-sort" className="sr-only">
                Sıralama
              </label>
              <select
                id="expert-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortId)}
                className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-4 pr-10 text-sm font-medium text-brand-900 shadow-card transition-colors hover:border-brand-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {hasActiveState ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {query.trim() ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-800 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                “{query.trim()}”
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">aramasını kaldır</span>
              </button>
            ) : null}
            {selectedCategory ? (
              <button
                type="button"
                onClick={() => setCategory("all")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-800 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {selectedCategory.name}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">kategori filtresini kaldır</span>
              </button>
            ) : null}
            {selectedPriceRange && price !== "all" ? (
              <button
                type="button"
                onClick={() => setPrice("all")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-800 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {selectedPriceRange.label}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">fiyat filtresini kaldır</span>
              </button>
            ) : null}
            {minRating > 0 ? (
              <button
                type="button"
                onClick={() => setMinRating(0)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-800 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {formatRating(minRating)} ve üzeri puan
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">puan filtresini kaldır</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full px-2 py-1.5 text-xs font-medium text-slate-500 underline-offset-2 transition-colors hover:text-brand-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              Tümünü temizle
            </button>
          </div>
        ) : null}

        <p className="mt-5 text-sm text-slate-600" aria-live="polite">
          <span className="font-semibold text-brand-950">{results.length}</span>{" "}
          uzman bulundu
        </p>

        {results.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((item) => (
              <ExpertCard
                key={item.expert.slug}
                expert={item.expert}
                startingPrice={item.startingPrice}
                photo={item.photo}
              />
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyState
              icon={SearchX}
              title="Aramanla eşleşen uzman bulunamadı"
              description="Arama kelimeni değiştirebilir veya kategori, fiyat ve puan filtrelerini temizleyebilirsin."
              action={
                <Button variant="primary" size="sm" onClick={resetFilters}>
                  Filtreleri temizle
                </Button>
              }
            />
          </div>
        )}
      </div>

      {filtersOpen ? (
        <div
          className="fixed inset-0 z-[70] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filtreler"
        >
          <button
            type="button"
            aria-label="Filtreleri kapat"
            tabIndex={-1}
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 cursor-default bg-brand-950/50 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 right-0 flex w-[90%] max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-semibold text-brand-950">Filtreler</h2>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Filtre menüsünü kapat"
                className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FilterSidebar
                categories={categoryOptions}
                value={filterValue}
                onChange={handleFilterChange}
                onReset={resetFilters}
              />
            </div>
            <div className="border-t border-slate-100 p-4">
              <Button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="w-full"
              >
                Sonuçları göster ({results.length})
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
