import { randomUUID } from "node:crypto";
import { dbAll, dbGet, dbRun, nowIso } from "@/lib/db.server";
import { experts as mockExperts, getExpert } from "@/lib/data/experts";
import type { Expert } from "@/lib/types";

export interface ExpertRow {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  category: string;
  location: string;
  bio: string;
  tc_no: string;
  school: string;
  experience_years: number;
  verified: boolean | number;
  tone: string;
  created_at: string;
  user_name?: string;
}

const VALID_TONES = ["navy", "emerald", "amber", "rose", "sky", "violet"] as const;

async function reviewStats(slug: string): Promise<{ rating: number; count: number }> {
  try {
    const row = await dbGet<{ avg: number | null; count: number }>(
      "SELECT AVG(rating) AS avg, COUNT(*) AS count FROM reviews WHERE expert_slug = ?",
      slug
    );
    if (!row || !Number(row.count)) return { rating: 0, count: 0 };
    return { rating: Math.round(Number(row.avg ?? 0) * 10) / 10, count: Number(row.count) };
  } catch {
    return { rating: 0, count: 0 };
  }
}

async function completedCount(slug: string): Promise<number> {
  try {
    const row = await dbGet<{ count: number }>(
      "SELECT COUNT(*) AS count FROM appointments WHERE expert_slug = ? AND status = 'completed'",
      slug
    );
    return Number(row?.count ?? 0);
  } catch {
    return 0;
  }
}

async function rowToExpert(row: ExpertRow): Promise<Expert> {
  const tone = (VALID_TONES as readonly string[]).includes(row.tone)
    ? (row.tone as Expert["tone"])
    : "navy";
  const verified = Boolean(row.verified);
  const stats = await reviewStats(row.slug);
  const completed = await completedCount(row.slug);
  return {
    slug: row.slug,
    name: row.user_name ?? "Uzman",
    title: row.title,
    category: row.category as Expert["category"],
    location: row.location,
    tone,
    rating: stats.rating,
    reviewCount: stats.count,
    experienceYears: row.experience_years,
    verified,
    responseTime: "24 saat içinde",
    memberSince: row.created_at.slice(0, 10),
    completedBookings: completed,
    shortBio: row.bio || "UZIO üzerinden hizmet veren uzman.",
    bio: row.bio ? row.bio.split(/\n{2,}/) : ["UZIO üzerinden hizmet veren uzman."],
    skills: [],
    languages: ["Türkçe"],
    experience: [],
    education: [
      {
        school: row.school,
        degree: verified ? "Belge doğrulandı" : "Belge incelemesi bekliyor",
        period: row.created_at.slice(0, 4),
      },
    ],
    availability: [],
  };
}

export async function getDbExpertRow(slug: string): Promise<ExpertRow | undefined> {
  return dbGet<ExpertRow>(
    `SELECT e.*, u.name AS user_name FROM experts e JOIN users u ON u.id = e.user_id WHERE e.slug = ?`,
    slug
  );
}

export async function getDbExpertRowById(id: string): Promise<ExpertRow | undefined> {
  return dbGet<ExpertRow>(
    `SELECT e.*, u.name AS user_name FROM experts e JOIN users u ON u.id = e.user_id WHERE e.id = ?`,
    id
  );
}

export async function getDbExpertRowByUser(userId: string): Promise<ExpertRow | undefined> {
  return dbGet<ExpertRow>(
    `SELECT e.*, u.name AS user_name FROM experts e JOIN users u ON u.id = e.user_id WHERE e.user_id = ?`,
    userId
  );
}

/** Statik örnek uzmanlar + veritabanına kayıtlı uzmanlar. */
export async function getExpertAny(slug: string): Promise<Expert | undefined> {
  const mock = getExpert(slug);
  if (mock) return mock;
  const row = await getDbExpertRow(slug);
  return row ? rowToExpert(row) : undefined;
}

export function getExpertRowToExpert(row: ExpertRow): Promise<Expert> {
  return rowToExpert(row);
}

/** Keşfet sayfasında gösterilecek doğrulanmış veritabanı uzmanları. */
export async function listVerifiedDbExperts(): Promise<Expert[]> {
  try {
    const rows = await dbAll<ExpertRow>(
      `SELECT e.*, u.name AS user_name FROM experts e JOIN users u ON u.id = e.user_id WHERE e.verified = true ORDER BY e.created_at DESC`
    );
    return await Promise.all(rows.map(rowToExpert));
  } catch {
    return [];
  }
}

/** Tüm herkese açık uzmanlar: örnek uzmanlar + doğrulanmış yeni uzmanlar. */
export async function getAllPublicExperts(): Promise<Expert[]> {
  const mock = mockExperts;
  const extras = await listVerifiedDbExperts();
  const known = new Set(mock.map((expert) => expert.slug));
  return [...mock, ...extras.filter((expert) => !known.has(expert.slug))];
}

export interface PendingExpertRow extends ExpertRow {
  email: string;
  doc_id: string | null;
  doc_original_name: string | null;
  doc_mime: string | null;
  doc_size: number | null;
  doc_status: string | null;
}

export async function listExpertApplications(): Promise<PendingExpertRow[]> {
  return dbAll<PendingExpertRow>(
    `SELECT e.*, u.name AS user_name, u.email,
            d.id AS doc_id, d.original_name AS doc_original_name,
            d.mime AS doc_mime, d.size AS doc_size, d.status AS doc_status
     FROM experts e
     JOIN users u ON u.id = e.user_id
     LEFT JOIN expert_documents d ON d.expert_id = e.id
     ORDER BY e.created_at DESC`
  );
}

export async function setExpertVerified(expertId: string, approved: boolean): Promise<boolean> {
  const row = await getDbExpertRowById(expertId);
  if (!row) return false;
  await dbRun("UPDATE experts SET verified = ? WHERE id = ?", approved, expertId);
  await dbRun(
    "UPDATE expert_documents SET status = ? WHERE expert_id = ?",
    approved ? "approved" : "rejected",
    expertId
  );
  await dbRun(
    "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at) VALUES (?, ?, ?, ?, 'system', false, ?)",
    randomUUID(),
    row.user_id,
    approved ? "Uzman profilin doğrulandı" : "Belge incelemesi sonuçlandı",
    approved
      ? "Eğitim belgen onaylandı. Profilin artık doğrulanmış uzman olarak görünüyor."
      : "Yüklediğin belge doğrulanamadı. Lütfen belgeni kontrol edip tekrar başvur.",
    nowIso()
  );
  return true;
}
