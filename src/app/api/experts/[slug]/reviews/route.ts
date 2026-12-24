import { NextResponse, type NextRequest } from "next/server";
import { dbAll } from "@/lib/db.server";
import { getReviewsByExpert } from "@/lib/data/reviews";
import { getExpertAny } from "@/lib/experts.server";
import type { AvatarTone } from "@/lib/types";

interface DbReviewRow {
  id: string;
  service_slug: string;
  rating: number;
  comment: string;
  created_at: string;
  author: string;
}

const TONES: AvatarTone[] = ["navy", "emerald", "amber", "rose", "sky", "violet"];

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => `${part.charAt(0).toUpperCase()}.`)
    .join(" ");
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const expert = await getExpertAny(slug);
  if (!expert) return NextResponse.json({ ok: false, error: "expert_not_found" }, { status: 404 });

  const base = getReviewsByExpert(slug).map((review) => ({
    id: review.id,
    author: review.author,
    tone: review.tone,
    rating: review.rating,
    date: review.date,
    comment: review.comment,
    serviceSlug: review.serviceSlug,
  }));

  let extra: typeof base = [];
  try {
    const rows = await dbAll<DbReviewRow>(
      `SELECT r.id, r.service_slug, r.rating, r.comment, r.created_at, u.name AS author
       FROM reviews r JOIN users u ON u.id = r.customer_id WHERE r.expert_slug = ? ORDER BY r.created_at DESC`,
      slug
    );
    extra = rows.map((row, index) => ({
      id: row.id,
      author: initials(row.author),
      tone: TONES[index % TONES.length],
      rating: row.rating,
      date: row.created_at.slice(0, 10),
      comment: row.comment,
      serviceSlug: row.service_slug,
    }));
  } catch (error) {
    console.error("[reviews] yorumlar okunamadı", error);
  }

  const all = [...extra, ...base];
  return NextResponse.json(
    { ok: true, reviews: all },
    { headers: { "Cache-Control": "no-store" } }
  );
}
