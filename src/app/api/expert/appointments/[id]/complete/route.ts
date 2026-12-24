import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { getAppointment } from "@/lib/booking.server";
import { dbRun, nowIso } from "@/lib/db.server";
import { getServiceAny as getService } from "@/lib/services.server";
import { getDbExpertRowByUser } from "@/lib/experts.server";
import { recordVerifiedServerEvent } from "@/lib/marketing/server-events";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");
  if (user.role !== "expert") return jsonError(403, "expert_only");

  const expert = await getDbExpertRowByUser(user.id);
  if (!expert) return jsonError(403, "expert_profile_missing");

  const { id } = await context.params;
  const appointment = await getAppointment(id);
  if (!appointment || appointment.expert_slug !== expert.slug) {
    return jsonError(404, "appointment_not_found");
  }
  if (appointment.status !== "confirmed") {
    return jsonError(409, "not_completable", "Yalnızca onaylanmış randevu tamamlanabilir.");
  }

  try {
    await dbRun("UPDATE appointments SET status = 'completed' WHERE id = ?", appointment.id);
    const now = nowIso();
    await dbRun(
      "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at) VALUES (?, ?, ?, ?, 'appointment', false, ?)",
      randomUUID(),
      appointment.customer_id,
      "Görüşme tamamlandı",
      "Görüşmen tamamlandı. Deneyimini değerlendirebilirsin.",
      now
    );
    const service = await getService(appointment.service_slug);
    await recordVerifiedServerEvent("booking_completed", {
      category: service?.category,
      expertSlug: appointment.expert_slug,
      serviceSlug: appointment.service_slug,
      referralCode: appointment.referral_code ?? undefined,
      amount: appointment.price,
    }).catch((error) => console.error("[marketing] booking_completed kaydedilemedi", error));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[expert] randevu tamamlanamadı", error);
    return jsonError(503, "storage_unavailable");
  }
}
