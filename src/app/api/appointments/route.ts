import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { createAppointment } from "@/lib/booking.server";

function text(value: unknown, max = 80): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized", "Randevu için giriş yapmalısın.");
  if (user.role !== "customer") {
    return jsonError(403, "customer_only", "Randevu yalnızca müşteri hesaplarıyla oluşturulabilir.");
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError(400, "invalid_json");
  }

  const expertSlug = text(body.expertSlug);
  const serviceSlug = text(body.serviceSlug);
  const date = text(body.date, 10);
  const time = text(body.time, 5);
  if (!expertSlug || !serviceSlug || !date || !time) {
    return jsonError(400, "missing_fields", "Tarih, saat ve hizmet seçilmeli.");
  }

  try {
    const result = await createAppointment({
      customerId: user.id,
      expertSlug,
      serviceSlug,
      date,
      time,
      referralCode: text(body.referralCode)?.toUpperCase(),
      utmSource: text(body.utmSource),
      utmMedium: text(body.utmMedium),
      utmCampaign: text(body.utmCampaign),
    });
    if (!result.ok) return jsonError(400, result.error, result.message);
    return NextResponse.json({ ok: true, appointmentId: result.id }, { status: 201 });
  } catch (error) {
    console.error("[booking] randevu oluşturulamadı", error);
    return jsonError(503, "storage_unavailable", "Randevu şu an oluşturulamadı.");
  }
}
