import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { getAppointment } from "@/lib/booking.server";
import { dbGet, dbRun, nowIso } from "@/lib/db.server";
import { getServiceAny as getService } from "@/lib/services.server";
import { recordVerifiedServerEvent } from "@/lib/marketing/server-events";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized", "Yorum için giriş yapmalısın.");
  if (user.role !== "customer") return jsonError(403, "customer_only");

  let body: { appointmentId?: unknown; rating?: unknown; comment?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError(400, "invalid_json");
  }

  const appointmentId = typeof body.appointmentId === "string" ? body.appointmentId : "";
  const rating = typeof body.rating === "number" ? Math.round(body.rating) : 0;
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";

  if (rating < 1 || rating > 5) return jsonError(400, "invalid_rating", "1 ile 5 arasında puan seç.");
  if (comment.length < 10) return jsonError(400, "comment_too_short", "Yorum en az 10 karakter olmalı.");
  if (comment.length > 1000) return jsonError(400, "comment_too_long", "Yorum en fazla 1000 karakter olabilir.");

  const appointment = await getAppointment(appointmentId);
  if (!appointment || appointment.customer_id !== user.id) {
    return jsonError(404, "appointment_not_found");
  }
  if (appointment.status !== "completed") {
    return jsonError(409, "not_completed", "Yalnızca tamamlanan görüşmeler değerlendirilebilir.");
  }
  if (await dbGet<{ id: string }>("SELECT id FROM reviews WHERE appointment_id = ?", appointment.id)) {
    return jsonError(409, "already_reviewed", "Bu görüşmeyi zaten değerlendirdin.");
  }

  try {
    const id = randomUUID();
    await dbRun(
      `INSERT INTO reviews (id, appointment_id, customer_id, expert_slug, service_slug, rating, comment, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      appointment.id,
      user.id,
      appointment.expert_slug,
      appointment.service_slug,
      rating,
      comment,
      nowIso()
    );
    const service = await getService(appointment.service_slug);
    await recordVerifiedServerEvent("review_submitted", {
      category: service?.category,
      expertSlug: appointment.expert_slug,
      serviceSlug: appointment.service_slug,
      referralCode: appointment.referral_code ?? undefined,
    }).catch((error) => console.error("[marketing] review_submitted kaydedilemedi", error));
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("[reviews] yorum kaydedilemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
