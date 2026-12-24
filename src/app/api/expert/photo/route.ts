import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { getDbExpertRowByUser } from "@/lib/experts.server";
import {
  deleteExpertPhoto,
  getExpertPhotoUrl,
  PHOTO_MAX_BYTES,
  saveExpertPhoto,
} from "@/lib/photos.server";

async function authorize(request: NextRequest) {
  if (!sameOrigin(request)) return { error: jsonError(403, "forbidden") };
  const user = await requestUser(request);
  if (!user) return { error: jsonError(401, "unauthorized", "Fotoğraf yüklemek için giriş yapmalısın.") };
  if (user.role !== "expert") return { error: jsonError(403, "expert_only") };
  const expert = await getDbExpertRowByUser(user.id);
  if (!expert) return { error: jsonError(403, "expert_profile_missing") };
  return { expert };
}

export async function POST(request: NextRequest) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > PHOTO_MAX_BYTES + 64 * 1024) {
    return jsonError(413, "too_large", "Fotoğraf en fazla 2 MB olabilir.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError(400, "invalid_form", "Fotoğraf okunamadı.");
  }
  const file = form.get("photo");
  if (!(file instanceof File)) {
    return jsonError(400, "missing_photo", "Bir fotoğraf seç.");
  }
  if (file.size > PHOTO_MAX_BYTES) {
    return jsonError(413, "too_large", "Fotoğraf en fazla 2 MB olabilir.");
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const result = await saveExpertPhoto(auth.expert.id, file.type, bytes);
    if (!result.ok) return jsonError(400, result.error, result.message);
    return NextResponse.json({
      ok: true,
      photo: (await getExpertPhotoUrl(auth.expert.slug)) ?? null,
    });
  } catch (error) {
    console.error("[expert] fotoğraf kaydedilemedi", error);
    return jsonError(503, "storage_unavailable", "Fotoğraf şu an yüklenemedi.");
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await authorize(request);
  if (auth.error) return auth.error;
  try {
    await deleteExpertPhoto(auth.expert.id);
    return NextResponse.json({ ok: true, photo: null });
  } catch (error) {
    console.error("[expert] fotoğraf silinemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
