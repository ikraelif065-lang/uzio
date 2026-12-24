"use client";

import { RotateCcw } from "lucide-react";
import { PRICE_RANGES, RATING_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface FilterState {
  category: string;
  price: string;
  minRating: number;
}

export interface CategoryOption {
  slug: string;
  name: string;
  count: number;
}

function RadioRow({
  name,
  checked,
  onChange,
  label,
  count,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-slate-50",
        checked ? "font-medium text-brand-950" : "text-slate-600"
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "grid h-4 w-4 shrink-0 place-items-center rounded-full border bg-white transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 peer-focus-visible:ring-offset-2",
            checked ? "border-brand-900 bg-brand-900" : "border-slate-300"
          )}
        >
          {checked ? (
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
          ) : null}
        </span>
        <span className="truncate">{label}</span>
      </span>
      {count !== undefined ? (
        <span className="shrink-0 text-xs tabular-nums text-slate-400">
          {count}
        </span>
      ) : null}
    </label>
  );
}

export function FilterSidebar({
  categories,
  value,
  onChange,
  onReset,
}: {
  categories: CategoryOption[];
  value: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
}) {
  const isDefault =
    value.category === "all" && value.price === "all" && value.minRating === 0;

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Kategori
        </legend>
        <div className="mt-2.5 -mx-2 space-y-0.5">
          <RadioRow
            name="filter-category"
            label="Tüm kategoriler"
            checked={value.category === "all"}
            onChange={() => onChange({ category: "all" })}
          />
          {categories.map((category) => (
            <RadioRow
              key={category.slug}
              name="filter-category"
              label={category.name}
              count={category.count}
              checked={value.category === category.slug}
              onChange={() => onChange({ category: category.slug })}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="border-t border-slate-100 pt-6">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Fiyat aralığı
        </legend>
        <div className="mt-2.5 -mx-2 space-y-0.5">
          {PRICE_RANGES.map((range) => (
            <RadioRow
              key={range.id}
              name="filter-price"
              label={range.label}
              checked={value.price === range.id}
              onChange={() => onChange({ price: range.id })}
            />
          ))}
        </div>
        <p className="mt-2 px-2 text-xs text-slate-400">
          Uzmanın başlangıç fiyatına göre
        </p>
      </fieldset>

      <fieldset className="border-t border-slate-100 pt-6">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Minimum puan
        </legend>
        <div className="mt-2.5 -mx-2 space-y-0.5">
          {RATING_OPTIONS.map((option) => (
            <RadioRow
              key={option.id}
              name="filter-rating"
              label={option.label}
              checked={value.minRating === option.min}
              onChange={() => onChange({ minRating: option.min })}
            />
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={onReset}
        disabled={isDefault}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-brand-800 transition-colors hover:text-brand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        Filtreleri temizle
      </button>
    </div>
  );
}
