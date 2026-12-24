import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { setDbAvailability } from "@/lib/booking.server";
import { getDbExpertRowByUser } from "@/lib/experts.server";

export async function PUT(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");
  if (user.role !== "expert") return jsonError(403, "expert_only");
  const expert = await getDbExpertRowByUser(user.id);
  if (!expert) return jsonError(403, "expert_profile_missing");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "invalid_json");
  }
  const rawDays =
    body && typeof body === "object" && Array.isArray((body as { days?: unknown }).days)
      ? (body as { days: unknown[] }).days
      : null;
  if (!rawDays) return jsonError(400, "invalid_payload", "Gün listesi gerekli.");

  const entries: { weekday: number; times: string[] }[] = [];
  for (const item of rawDays) {
    if (!item || typeof item !== "object") return jsonError(400, "invalid_payload");
    const record = item as Record<string, unknown>;
    const weekday = Number(record.weekday);
    const times = Array.isArray(record.times)
      ? record.times.filter((time): time is string => typeof time === "string")
      : [];
    entries.push({ weekday, times });
  }

  try {
    const result = await setDbAvailability(expert.slug, entries);
    if (!result.ok) {
      const message =
        result.error === "not_editable"
          ? "Örnek uzman takvimi düzenlenemez."
          : "Takvim verisi geçersiz.";
      return jsonError(400, result.error, message);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[expert] takvim güncellenemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
