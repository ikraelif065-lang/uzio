import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { dbGet, dbRun, nowIso } from "@/lib/db.server";
import { getExpertAny } from "@/lib/experts.server";

export async function GET(request: NextRequest) {
  const user = await requestUser(request);
  const slug = request.nextUrl.searchParams.get("expert")?.trim() ?? "";
  if (!user) return NextResponse.json({ ok: true, authenticated: false, favorite: false });
  if (!slug) return jsonError(400, "missing_expert");
  const existing = await dbGet<{ user_id: string }>(
    "SELECT user_id FROM favorites WHERE user_id = ? AND expert_slug = ?",
    user.id,
    slug
  );
  return NextResponse.json(
    { ok: true, authenticated: true, favorite: Boolean(existing) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized", "Favoriler için giriş yapmalısın.");

  let body: { expertSlug?: unknown };
  try {
    body = (await request.json()) as { expertSlug?: unknown };
  } catch {
    return jsonError(400, "invalid_json");
  }
  const slug = typeof body.expertSlug === "string" ? body.expertSlug : "";
  if (!slug || !(await getExpertAny(slug))) return jsonError(404, "expert_not_found");

  try {
    const existing = await dbGet<{ user_id: string }>(
      "SELECT user_id FROM favorites WHERE user_id = ? AND expert_slug = ?",
      user.id,
      slug
    );
    if (existing) {
      await dbRun("DELETE FROM favorites WHERE user_id = ? AND expert_slug = ?", user.id, slug);
      return NextResponse.json({ ok: true, favorite: false });
    }
    await dbRun(
      "INSERT INTO favorites (user_id, expert_slug, created_at) VALUES (?, ?, ?)",
      user.id,
      slug,
      nowIso()
    );
    return NextResponse.json({ ok: true, favorite: true });
  } catch (error) {
    console.error("[panel] favori güncellenemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
