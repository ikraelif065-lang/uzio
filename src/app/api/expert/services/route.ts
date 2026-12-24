import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { getDbExpertRowByUser } from "@/lib/experts.server";
import { createDbService, parseServiceInput } from "@/lib/services.server";

export async function POST(request: NextRequest) {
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

  const parsed = parseServiceInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: "validation_failed", errors: parsed.errors }, { status: 400 });
  }

  try {
    const result = await createDbService(expert.id, parsed.input);
    if (!result.ok) return jsonError(400, result.error);
    return NextResponse.json({ ok: true, service: result.service }, { status: 201 });
  } catch (error) {
    console.error("[expert] hizmet oluşturulamadı", error);
    return jsonError(503, "storage_unavailable", "Hizmet şu an oluşturulamadı.");
  }
}
