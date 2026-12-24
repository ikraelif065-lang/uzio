import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { dbRun } from "@/lib/db.server";
import { categories } from "@/lib/data/categories";
import { getDbExpertRowByUser } from "@/lib/experts.server";

export async function PATCH(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");
  if (user.role !== "expert") return jsonError(403, "expert_only");
  const expert = await getDbExpertRowByUser(user.id);
  if (!expert) return jsonError(404, "expert_profile_missing");

  let body: { title?: unknown; bio?: unknown; location?: unknown; category?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError(400, "invalid_json");
  }

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 100) : expert.title;
  const bio = typeof body.bio === "string" ? body.bio.trim().slice(0, 2000) : expert.bio;
  const location = typeof body.location === "string" ? body.location.trim().slice(0, 60) : expert.location;
  const category = typeof body.category === "string" ? body.category : expert.category;

  const errors: Record<string, string> = {};
  if (title.length < 2) errors.title = "Uzmanlık başlığını gir.";
  if (!categories.some((item) => item.slug === category)) errors.category = "Geçersiz kategori.";
  if (location.length < 2) errors.location = "Şehir bilgisini gir.";
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, error: "validation_failed", errors }, { status: 400 });
  }

  try {
    await dbRun(
      "UPDATE experts SET title = ?, bio = ?, location = ?, category = ? WHERE id = ?",
      title,
      bio,
      location,
      category,
      expert.id
    );
    return NextResponse.json({ ok: true, profile: { title, bio, location, category } });
  } catch (error) {
    console.error("[expert] profil güncellenemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
