import { randomUUID } from "node:crypto";
import { getAppointment, getPayment, getPurchase, type PaymentRow } from "@/lib/booking.server";
import { dbGet, dbRun, nowIso } from "@/lib/db.server";
import { getServiceAny as getService } from "@/lib/services.server";
import { recordVerifiedServerEvent } from "@/lib/marketing/server-events";

export type CompletePaymentResult =
  | { ok: true; alreadyPaid: boolean }
  | { ok: false; error: string };

/**
 * Ödeme başarıyla doğrulandıktan sonra (test sağlayıcısı veya PayTR imzalı
 * callback) rezervasyon/paket kaydını onaylar, bildirimi oluşturur ve
 * sunucu doğrulamalı payment_succeeded olayını kaydeder. Idempotenttir.
 */
export async function completePayment(paymentId: string): Promise<CompletePaymentResult> {
  const payment = await getPayment(paymentId);
  if (!payment) return { ok: false, error: "payment_not_found" };
  if (payment.status === "succeeded") return { ok: true, alreadyPaid: true };
  if (payment.status !== "pending") return { ok: false, error: "payment_not_pending" };

  const now = nowIso();
  await dbRun("UPDATE payments SET status = 'succeeded', paid_at = ? WHERE id = ?", now, payment.id);

  let category: string | undefined;
  let expertSlug: string | undefined;
  let serviceSlug: string | undefined;
  let referralCode: string | undefined;
  let source: string | undefined;
  let medium: string | undefined;
  let campaign: string | undefined;

  if (payment.kind === "appointment") {
    const appointment = await getAppointment(payment.ref_id);
    if (!appointment) return { ok: false, error: "appointment_not_found" };
    await dbRun("UPDATE appointments SET status = 'confirmed' WHERE id = ?", appointment.id);
    const service = await getService(appointment.service_slug);
    category = service?.category;
    expertSlug = appointment.expert_slug;
    serviceSlug = appointment.service_slug;
    referralCode = appointment.referral_code ?? undefined;
    source = appointment.utm_source ?? undefined;
    medium = appointment.utm_medium ?? undefined;
    campaign = appointment.utm_campaign ?? undefined;
    await dbRun(
      "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at) VALUES (?, ?, ?, ?, 'appointment', false, ?)",
      randomUUID(),
      payment.user_id,
      "Randevun onaylandı",
      `${appointment.date} ${appointment.time} için randevun onaylandı.`,
      now
    );
  } else {
    const purchase = await getPurchase(payment.ref_id);
    if (!purchase) return { ok: false, error: "purchase_not_found" };
    await dbRun("UPDATE purchases SET status = 'paid' WHERE id = ?", purchase.id);
    const service = await getService(purchase.service_slug);
    category = service?.category;
    expertSlug = purchase.expert_slug;
    serviceSlug = purchase.service_slug;
    referralCode = purchase.referral_code ?? undefined;
    source = purchase.utm_source ?? undefined;
    medium = purchase.utm_medium ?? undefined;
    campaign = purchase.utm_campaign ?? undefined;
    await dbRun(
      "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at) VALUES (?, ?, ?, ?, 'package', false, ?)",
      randomUUID(),
      payment.user_id,
      "Paketin hazır",
      `${purchase.package_name} paketin aktifleştirildi. ${purchase.total_sessions} seans hakkın var.`,
      now
    );
  }

  await recordVerifiedServerEvent("payment_succeeded", {
    category,
    expertSlug,
    serviceSlug,
    referralCode,
    source,
    medium,
    campaign,
    amount: payment.amount,
  }).catch((error) => console.error("[marketing] payment_succeeded kaydedilemedi", error));

  return { ok: true, alreadyPaid: false };
}

export async function markPaymentFailed(paymentId: string): Promise<void> {
  const payment = await getPayment(paymentId);
  if (!payment || payment.status !== "pending") return;
  await dbRun("UPDATE payments SET status = 'failed' WHERE id = ?", paymentId);
}

export async function getPaymentByProviderRef(providerRef: string): Promise<PaymentRow | undefined> {
  return dbGet<PaymentRow>("SELECT * FROM payments WHERE provider_ref = ?", providerRef);
}
