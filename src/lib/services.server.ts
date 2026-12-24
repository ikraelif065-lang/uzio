import { randomUUID } from "node:crypto";
import { dbAll, dbGet, dbRun, nowIso } from "@/lib/db.server";
import { categories } from "@/lib/data/categories";
import { getService, getServicesByExpert } from "@/lib/data/services";
import { getDbExpertRowById } from "@/lib/experts.server";
import type { Service, ServicePackage } from "@/lib/types";
import { slugify } from "@/lib/slug";

export interface ServiceRow {
  id: string;
  slug: string;
  expert_slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  duration_min: number;
  format: string;
  price: number;
  includes: string;
  packages: string;
  popular: boolean | number;
  created_at: string;
}

function parseList(value: unknown): string[] {
  try {
    const parsed: unknown = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function parsePackages(value: unknown): ServicePackage[] {
  try {
    const parsed: unknown = typeof value === "string" ? JSON.parse(value) : value;
    return Array.isArray(parsed) ? (parsed as ServicePackage[]) : [];
  } catch {
    return [];
  }
}

function round10(value: number): number {
  return Math.round(value / 10) * 10;
}

export function buildDefaultPackages(base: number, durationMin: number): ServicePackage[] {
  return [
    {
      id: "tek",
      name: "Tek Seans",
      description: "Tek seferlik birebir görüşme.",
      durationMin,
      sessions: 1,
      price: base,
      features: ["1 birebir seans", `${durationMin} dakika görüşme`, "Online görüşme bağlantısı"],
    },
    {
      id: "dort",
      name: "4 Seanslık Paket",
      description: "Düzenli ilerlemek için 4 seans.",
      durationMin,
      sessions: 4,
      price: round10(base * 4 * 0.9),
      features: ["4 birebir seans", "%10 tasarruf", "Esnek randevu planlama"],
      popular: true,
    },
    {
      id: "sekiz",
      name: "8 Seanslık Paket",
      description: "Uzun vadeli gelişim için 8 seans.",
      durationMin,
      sessions: 8,
      price: round10(base * 8 * 0.85),
      features: ["8 birebir seans", "%15 tasarruf", "Esnek randevu planlama", "İlerleme takibi"],
    },
  ];
}

function rowToService(row: ServiceRow): Service {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category as Service["category"],
    expertSlug: row.expert_slug,
    summary: row.summary,
    description: parseList(row.description),
    durationMin: row.duration_min,
    format: row.format,
    price: row.price,
    rating: 0,
    reviewCount: 0,
    popular: Boolean(row.popular),
    includes: parseList(row.includes),
    packages: parsePackages(row.packages),
  };
}

export async function getDbService(slug: string): Promise<Service | undefined> {
  const row = await dbGet<ServiceRow>("SELECT * FROM services WHERE slug = ?", slug);
  return row ? rowToService(row) : undefined;
}

export async function listDbServicesByExpert(expertSlug: string): Promise<Service[]> {
  const rows = await dbAll<ServiceRow>(
    "SELECT * FROM services WHERE expert_slug = ? ORDER BY created_at DESC",
    expertSlug
  );
  return rows.map(rowToService);
}

export async function listDbServices(): Promise<Service[]> {
  const rows = await dbAll<ServiceRow>("SELECT * FROM services ORDER BY created_at DESC");
  return rows.map(rowToService);
}

export async function getServiceAny(slug: string): Promise<Service | undefined> {
  return getService(slug) ?? (await getDbService(slug));
}

export async function getServicesByExpertAny(expertSlug: string): Promise<Service[]> {
  const mock = getServicesByExpert(expertSlug);
  if (mock.length > 0) return mock;
  return listDbServicesByExpert(expertSlug);
}

export async function listEditableServicesForExpert(
  expertSlug: string
): Promise<(ServiceRow & { service: Service })[]> {
  const rows = await dbAll<ServiceRow>(
    "SELECT * FROM services WHERE expert_slug = ? ORDER BY created_at DESC",
    expertSlug
  );
  return rows.map((row) => ({ ...row, service: rowToService(row) }));
}

const ALLOWED_FORMATS = ["Online", "Online / Yüz yüze"];

export interface ServiceInput {
  title: string;
  category: string;
  summary: string;
  description: string;
  durationMin: number;
  format: string;
  price: number;
  includes: string;
}

export function parseServiceInput(raw: unknown): { ok: true; input: ServiceInput } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const text = (key: string) => (typeof record[key] === "string" ? (record[key] as string).trim() : "");

  const title = text("title");
  const category = text("category");
  const summary = text("summary");
  const description = text("description");
  const format = text("format") || "Online";
  const includes = text("includes");
  const durationMin = Number(record.durationMin);
  const price = Number(record.price);

  if (title.length < 4) errors.title = "Hizmet başlığı en az 4 karakter olmalı.";
  if (title.length > 90) errors.title = "Hizmet başlığı en fazla 90 karakter olabilir.";
  if (!categories.some((item) => item.slug === category)) errors.category = "Geçerli bir kategori seç.";
  if (summary.length < 10) errors.summary = "Kısa açıklama en az 10 karakter olmalı.";
  if (summary.length > 200) errors.summary = "Kısa açıklama en fazla 200 karakter olabilir.";
  if (description.length < 30) errors.description = "Açıklama en az 30 karakter olmalı.";
  if (description.length > 2000) errors.description = "Açıklama en fazla 2000 karakter olabilir.";
  if (!Number.isFinite(durationMin) || durationMin < 15 || durationMin > 480) {
    errors.durationMin = "Süre 15–480 dakika arasında olmalı.";
  }
  if (!ALLOWED_FORMATS.includes(format)) errors.format = "Geçersiz görüşme biçimi.";
  if (!Number.isFinite(price) || price < 50 || price > 50000) {
    errors.price = "Fiyat 50 ₺ ile 50.000 ₺ arasında olmalı.";
  }
  if (includes.length > 600) errors.includes = "Dahil olanlar en fazla 600 karakter olabilir.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, input: { title, category, summary, description, durationMin: Math.round(durationMin), format, price: Math.round(price), includes } };
}

async function uniqueServiceSlug(title: string): Promise<string> {
  const base = slugify(title) || "hizmet";
  let slug = base;
  let counter = 1;
  while (await getServiceAny(slug)) {
    counter += 1;
    slug = `${base}-${counter}`;
  }
  return slug;
}

function includeLines(includes: string): string[] {
  return includes
    .split(/\r?\n|;/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export async function createDbService(
  expertId: string,
  input: ServiceInput
): Promise<{ ok: true; service: Service } | { ok: false; error: string }> {
  const expert = await getDbExpertRowById(expertId);
  if (!expert) return { ok: false, error: "expert_profile_missing" };
  const id = randomUUID();
  const slug = await uniqueServiceSlug(input.title);
  const packages = buildDefaultPackages(input.price, input.durationMin);
  const includes = includeLines(input.includes);
  const finalIncludes =
    includes.length > 0
      ? includes
      : [
          `${input.durationMin} dakikalık birebir görüşme`,
          "İhtiyaç değerlendirmesi",
          "Esnek randevu planlama",
        ];
  await dbRun(
    `INSERT INTO services (id, slug, expert_slug, title, category, summary, description, duration_min, format, price, includes, packages, popular, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, false, ?)`,
    id,
    slug,
    expert.slug,
    input.title,
    input.category,
    input.summary,
    JSON.stringify([input.description]),
    input.durationMin,
    input.format,
    input.price,
    JSON.stringify(finalIncludes),
    JSON.stringify(packages),
    nowIso()
  );
  const row = await dbGet<ServiceRow>("SELECT * FROM services WHERE id = ?", id);
  return row ? { ok: true, service: rowToService(row) } : { ok: false, error: "create_failed" };
}

export async function updateDbService(
  expertSlug: string,
  serviceId: string,
  input: ServiceInput
): Promise<{ ok: true; service: Service } | { ok: false; error: string }> {
  const row = await dbGet<ServiceRow>(
    "SELECT * FROM services WHERE id = ? AND expert_slug = ?",
    serviceId,
    expertSlug
  );
  if (!row) return { ok: false, error: "not_found" };
  const oldPackages = parsePackages(row.packages);
  const packages = buildDefaultPackages(input.price, input.durationMin).map((pkg) => {
    const old = oldPackages.find((item) => item.id === pkg.id);
    return old ? { ...pkg, features: old.features.length > 0 ? old.features : pkg.features } : pkg;
  });
  const includes = includeLines(input.includes);
  await dbRun(
    `UPDATE services SET title = ?, category = ?, summary = ?, description = ?, duration_min = ?, format = ?, price = ?, includes = ?, packages = ? WHERE id = ? AND expert_slug = ?`,
    input.title,
    input.category,
    input.summary,
    JSON.stringify([input.description]),
    input.durationMin,
    input.format,
    input.price,
    JSON.stringify(includes.length > 0 ? includes : parseList(row.includes)),
    JSON.stringify(packages),
    serviceId,
    expertSlug
  );
  const updated = await dbGet<ServiceRow>("SELECT * FROM services WHERE id = ?", serviceId);
  return updated ? { ok: true, service: rowToService(updated) } : { ok: false, error: "update_failed" };
}

export async function deleteDbService(expertSlug: string, serviceId: string): Promise<{ ok: boolean }> {
  const row = await dbGet<ServiceRow>(
    "SELECT id FROM services WHERE id = ? AND expert_slug = ?",
    serviceId,
    expertSlug
  );
  if (!row) return { ok: false };
  await dbRun("DELETE FROM services WHERE id = ? AND expert_slug = ?", serviceId, expertSlug);
  return { ok: true };
}
