import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import {
  createPayment,
  createPurchase,
  getAppointment,
  paymentProvider,
} from "@/lib/booking.server";
import { dbGet, dbRun } from "@/lib/db.server";
import { createPaytrToken, merchantOidFor, paytrConfig } from "@/lib/paytr.server";

/**
 * Ödeme başlatır.
 * - PAYMENT_PROVIDER=test  → geliştirme testi (gerçek para yok)
 * - PAYMENT_PROVIDER=paytr → PayTR iFrame token üretir, istemci iframe'i açar
 */
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized", "Ödeme için giriş yapmalısın.");
  if (user.role !== "customer") return jsonError(403, "customer_only");

  const provider = paymentProvider();
  if (provider !== "test" && provider !== "paytr") {
    return jsonError(
      503,
      "payment_provider_unavailable",
      "Ödeme sağlayıcısı henüz bağlı değil. Ödeme alınamıyor."
    );
  }
  if (provider === "paytr" && !paytrConfig()) {
    return jsonError(
      503,
      "payment_provider_unavailable",
      "PayTR yapılandırması eksik. Ödeme şu an alınamıyor."
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError(400, "invalid_json");
  }

  const kind = body.kind === "purchase" ? "purchase" : body.kind === "appointment" ? "appointment" : null;

  try {
    let paymentId = "";
    let amount = 0;
    let label = "";
    let purchaseId: string | undefined;

    if (kind === "appointment") {
      const id = typeof body.appointmentId === "string" ? body.appointmentId : "";
      const appointment = await getAppointment(id);
      if (!appointment || appointment.customer_id !== user.id) {
        return jsonError(404, "appointment_not_found");
      }
      if (appointment.status !== "pending_payment") {
        return jsonError(409, "not_payable", "Bu randevu için ödeme gerekmiyor.");
      }
      const existing = await dbGet<{ id: string }>(
        "SELECT id FROM payments WHERE kind = 'appointment' AND ref_id = ? AND status = 'pending'",
        appointment.id
      );
      if (existing) {
        paymentId = existing.id;
        amount = appointment.price;
      } else {
        const payment = await createPayment(user.id, "appointment", appointment.id, appointment.price);
        paymentId = payment.id;
        amount = payment.amount;
      }
      label = `Randevu ${appointment.date} ${appointment.time}`;
    } else if (kind === "purchase") {
      const serviceSlug = typeof body.serviceSlug === "string" ? body.serviceSlug : "";
      const packageId = typeof body.packageId === "string" ? body.packageId : "";
      if (!serviceSlug || !packageId) return jsonError(400, "missing_fields");
      const purchase = await createPurchase({
        customerId: user.id,
        serviceSlug,
        packageId,
        referralCode: typeof body.referralCode === "string" ? body.referralCode.toUpperCase() : undefined,
        utmSource: typeof body.utmSource === "string" ? body.utmSource : undefined,
        utmMedium: typeof body.utmMedium === "string" ? body.utmMedium : undefined,
        utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign : undefined,
      });
      if (!purchase.ok) return jsonError(400, purchase.error, purchase.message);
      const payment = await createPayment(user.id, "purchase", purchase.id, purchase.amount);
      paymentId = payment.id;
      amount = payment.amount;
      purchaseId = purchase.id;
      label = `UZIO paket ödemesi`;
    } else {
      return jsonError(400, "invalid_kind");
    }

    if (provider === "test") {
      return NextResponse.json({
        ok: true,
        paymentId,
        purchaseId,
        amount,
        mode: "test",
      });
    }

    const forwarded = request.headers.get("x-forwarded-for");
    const userIp = (forwarded ? forwarded.split(",")[0] : "").trim() || "127.0.0.1";
    const tokenResult = await createPaytrToken({
      paymentId,
      amount,
      email: user.email,
      userName: user.name,
      userPhone: user.phone,
      userAddress: user.city || "Türkiye",
      userIp,
      basketLabel: label,
    });
    if (!tokenResult.ok) {
      return jsonError(502, "payment_token_failed", "Ödeme sayfası açılamadı. Lütfen tekrar dene.");
    }
    await dbRun(
      "UPDATE payments SET provider = 'paytr', provider_ref = ? WHERE id = ?",
      merchantOidFor(paymentId),
      paymentId
    );
    return NextResponse.json({
      ok: true,
      paymentId,
      purchaseId,
      amount,
      mode: "paytr",
      iframeToken: tokenResult.token,
    });
  } catch (error) {
    console.error("[payments] ödeme başlatılamadı", error);
    return jsonError(503, "storage_unavailable");
  }
}
