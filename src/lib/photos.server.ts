import { dbGet, dbRun, nowIso } from "@/lib/db.server";
import { hasMockExpert } from "@/lib/data/experts";

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;

const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Dosya içeriğinden gerçek türü doğrular (MIME başlığına güvenilmez). */
export function detectImageType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function isAllowedPhotoMime(mime: string): boolean {
  return Boolean(PHOTO_TYPES[mime]);
}

export async function saveExpertPhoto(
  expertId: string,
  rawMime: string,
  bytes: Uint8Array
): Promise<{ ok: true; mime: string; updatedAt: string } | { ok: false; error: string; message: string }> {
  if (!isAllowedPhotoMime(rawMime)) {
    return { ok: false, error: "unsupported_type", message: "Yalnızca JPG, PNG veya WEBP yükleyebilirsin." };
  }
  if (bytes.length === 0 || bytes.length > PHOTO_MAX_BYTES) {
    return { ok: false, error: "too_large", message: "Fotoğraf en fazla 2 MB olabilir." };
  }
  const detected = detectImageType(bytes);
  if (!detected || detected !== rawMime) {
    return { ok: false, error: "invalid_image", message: "Dosya geçerli bir fotoğraf değil." };
  }
  const updatedAt = nowIso();
  await dbRun(
    `INSERT INTO expert_photos (expert_id, mime, size, data, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (expert_id) DO UPDATE SET mime = excluded.mime, size = excluded.size, data = excluded.data, updated_at = excluded.updated_at`,
    expertId,
    detected,
    bytes.length,
    bytes,
    updatedAt
  );
  return { ok: true, mime: detected, updatedAt };
}

export async function deleteExpertPhoto(expertId: string): Promise<void> {
  await dbRun("DELETE FROM expert_photos WHERE expert_id = ?", expertId);
}

export async function getExpertPhotoBlob(
  slug: string
): Promise<{ mime: string; data: Uint8Array; updatedAt: string } | undefined> {
  try {
    return await dbGet<{ mime: string; data: Uint8Array; updatedAt: string }>(
      `SELECT p.mime, p.data, p.updated_at AS updatedAt
       FROM expert_photos p JOIN experts e ON e.id = p.expert_id WHERE e.slug = ?`,
      slug
    );
  } catch {
    return undefined;
  }
}

/** Herkese açık fotoğraf adresi: örnek uzman → statik dosya, DB uzmanı → yüklenmiş fotoğraf. */
export async function getExpertPhotoUrl(slug: string): Promise<string | undefined> {
  if (hasMockExpert(slug)) return `/experts/${slug}.jpg`;
  try {
    const row = await dbGet<{ updated_at: string }>(
      `SELECT p.updated_at FROM expert_photos p JOIN experts e ON e.id = p.expert_id WHERE e.slug = ?`,
      slug
    );
    if (!row) return undefined;
    return `/api/experts/${encodeURIComponent(slug)}/photo?v=${encodeURIComponent(row.updated_at)}`;
  } catch {
    return undefined;
  }
}
