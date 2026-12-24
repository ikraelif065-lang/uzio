import { NextResponse, type NextRequest } from "next/server";
import { completePayment, getPaymentByProviderRef, markPaymentFailed } from "@/lib/payments.server";
import { verifyPaytrCallback } from "@/lib/paytr.server";

/**
 * PayTR bildirim (callback) uç noktası. PayTR, ödeme sonucunu bu adrese
 * x-www-form-urlencoded POST ile yollar. Hash doğrulanır, sipariş yalnızca ilk
 * bildirimde onaylanır, yanıt olarak düz metin "OK" döner.
 * Oturum/CSRF kontrolü YAPILMAZ (PayTR sunucudan çağırır).
 */
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new NextResponse("invalid body", { status: 400 });
  }

  const merchantOid = String(form.get("merchant_oid") ?? "");
  const status = String(form.get("status") ?? "");
  const totalAmount = String(form.get("total_amount") ?? "");
  const hash = String(form.get("hash") ?? "");

  if (!merchantOid || !status || !totalAmount || !hash) {
    return new NextResponse("missing fields", { status: 400 });
  }
  if (!verifyPaytrCallback({ merchantOid, status, totalAmount, hash })) {
    console.warn("[paytr] callback hash doğrulanamadı", merchantOid);
    return new NextResponse("PAYTR notification failed: bad hash", { status: 400 });
  }

  const payment = await getPaymentByProviderRef(merchantOid);
  if (!payment) {
    console.warn("[paytr] callback: ödeme bulunamadı", merchantOid);
    return new NextResponse("OK");
  }

  try {
    if (status === "success") {
      // Tayin edilen tutar ödeme kaydıyla uyumlu mu? (kurulum farkı olabilir)
      const expected = Math.round(payment.amount * 100);
      if (Number(totalAmount) < expected) {
        console.error("[paytr] tutar uyuşmuyor", merchantOid, totalAmount, expected);
        await markPaymentFailed(payment.id);
        return new NextResponse("OK");
      }
      const result = await completePayment(payment.id);
      if (!result.ok) {
        console.error("[paytr] ödeme tamamlanamadı", merchantOid, result.error);
      }
    } else {
      await markPaymentFailed(payment.id);
      console.info("[paytr] ödeme başarısız", merchantOid, String(form.get("failed_reason_msg") ?? ""));
    }
    return new NextResponse("OK");
  } catch (error) {
    console.error("[paytr] callback işlenemedi", merchantOid, error);
    // PayTR tekrar denemesi için OK dönmiyoruz.
    return new NextResponse("error", { status: 500 });
  }
}
