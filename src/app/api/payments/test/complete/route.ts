import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { getPayment, paymentProvider } from "@/lib/booking.server";
import { completePayment } from "@/lib/payments.server";

/**
 * Yalnızca PAYMENT_PROVIDER=test iken çalışır. Sunucu, ödeme kaydını ve
 * sahipliği doğruladıktan sonra rezervasyonu onaylar ve payment_succeeded
 * olayını sunucu tarafında üretir. Gerçek ödeme sağlayıcısı bağlandığında
 * bu uç nokta devre dışıdır.
 */
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");

  if (paymentProvider() !== "test") {
    return jsonError(403, "test_payments_disabled", "Test ödeme modu kapalı.");
  }

  let body: { paymentId?: unknown };
  try {
    body = (await request.json()) as { paymentId?: unknown };
  } catch {
    return jsonError(400, "invalid_json");
  }
  const paymentId = typeof body.paymentId === "string" ? body.paymentId : "";
  const payment = await getPayment(paymentId);
  if (!payment || payment.user_id !== user.id) {
    return jsonError(404, "payment_not_found");
  }

  try {
    const result = await completePayment(payment.id);
    if (!result.ok) {
      if (result.error === "payment_not_pending") return jsonError(409, "payment_not_pending");
      return jsonError(404, result.error);
    }
    return NextResponse.json({ ok: true, alreadyPaid: result.alreadyPaid });
  } catch (error) {
    console.error("[payments] test ödeme tamamlanamadı", error);
    return jsonError(503, "storage_unavailable");
  }
}
