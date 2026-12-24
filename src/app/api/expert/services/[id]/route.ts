import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { getDbExpertRowByUser } from "@/lib/experts.server";
import { deleteDbService, parseServiceInput, updateDbService } from "@/lib/services.server";

async function authorize(request: NextRequest) {
  if (!sameOrigin(request)) return { error: jsonError(403, "forbidden") };
  const user = await requestUser(request);
  if (!user) return { error: jsonError(401, "unauthorized") };
  if (user.role !== "expert") return { error: jsonError(403, "expert_only") };
  const expert = await getDbExpertRowByUser(user.id);
  if (!expert) return { error: jsonError(403, "expert_profile_missing") };
  return { expert };
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const { id } = await context.params;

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
    const result = await updateDbService(auth.expert.slug, id, parsed.input);
    if (!result.ok) return jsonError(404, result.error, "Hizmet bulunamadı.");
    return NextResponse.json({ ok: true, service: result.service });
  } catch (error) {
    console.error("[expert] hizmet güncellenemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  const { id } = await context.params;
  try {
    const result = await deleteDbService(auth.expert.slug, id);
    if (!result.ok) return jsonError(404, "not_found", "Hizmet bulunamadı.");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[expert] hizmet silinemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
