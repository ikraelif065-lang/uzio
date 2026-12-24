import type { PriceRange, SortId } from "@/lib/types";

export const SITE_NAME = "UZIO";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const COMMISSION_RATE = 0.1;

export const PRICE_RANGES: PriceRange[] = [
  { id: "all", label: "Tüm fiyatlar", min: 0, max: Number.POSITIVE_INFINITY },
  { id: "0-500", label: "500 ₺ ve altı", min: 0, max: 500 },
  { id: "500-800", label: "500 – 800 ₺", min: 501, max: 800 },
  { id: "800-1000", label: "800 – 1.000 ₺", min: 801, max: 1000 },
  { id: "1000+", label: "1.000 ₺ üzeri", min: 1001, max: Number.POSITIVE_INFINITY },
];

export const RATING_OPTIONS: { id: string; label: string; min: number }[] = [
  { id: "all", label: "Tüm puanlar", min: 0 },
  { id: "4.5", label: "4,5 ve üzeri", min: 4.5 },
  { id: "4", label: "4,0 ve üzeri", min: 4 },
  { id: "3.5", label: "3,5 ve üzeri", min: 3.5 },
];

export const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: "recommended", label: "Önerilen" },
  { id: "rating", label: "En yüksek puan" },
  { id: "reviews", label: "En çok değerlendirilen" },
  { id: "price-asc", label: "Fiyat: Artan" },
  { id: "price-desc", label: "Fiyat: Azalan" },
];
