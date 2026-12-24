import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * PayTR iFrame API (https://dev.paytr.com/iframe-api) sunucu tarafı.
 * Gerekli ortam değişkenleri:
 *   PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT
 *   PAYTR_TEST_MODE ("1" = mağaza canlıda iken test işlemi)
 *   PAYTR_CURRENCY (varsayılan "TL"; USD/EUR için PayTR onayı gerekir)
 */

interface PaytrConfig {
  merchantId: string;
  merchantKey: string;
  merchantSalt: string;
  testMode: "0" | "1";
  currency: string;
  siteUrl: string;
}

export function paytrConfig(): PaytrConfig | null {
  const merchantId = (process.env.PAYTR_MERCHANT_ID ?? "").trim();
  const merchantKey = (process.env.PAYTR_MERCHANT_KEY ?? "").trim();
  const merchantSalt = (process.env.PAYTR_MERCHANT_SALT ?? "").trim();
  if (!merchantId || !merchantKey || !merchantSalt) return null;
  return {
    merchantId,
    merchantKey,
    merchantSalt,
    testMode: process.env.PAYTR_TEST_MODE === "1" ? "1" : "0",
    currency: (process.env.PAYTR_CURRENCY ?? "TL").trim() || "TL",
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  };
}

function hmacBase64(key: string, data: string): string {
  return createHmac("sha256", key).update(data).digest("base64");
}

/** PayTR merchant_oid: yalnızca alfanümerik, en fazla 64 karakter. */
export function merchantOidFor(paymentId: string): string {
  return paymentId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 64);
}

export function buildPaytrTokenHash(input: {
  config: PaytrConfig;
  userIp: string;
  merchantOid: string;
  email: string;
  paymentAmount: number;
  userBasket: string;
  noInstallment: string;
  maxInstallment: string;
  currency: string;
  testMode: string;
}): string {
  const hashStr =
    input.config.merchantId +
    input.userIp +
    input.merchantOid +
    input.email +
    String(input.paymentAmount) +
    input.userBasket +
    input.noInstallment +
    input.maxInstallment +
    input.currency +
    input.testMode;
  return hmacBase64(input.config.merchantKey, hashStr + input.config.merchantSalt);
}

export interface PaytrTokenInput {
  paymentId: string;
  amount: number; // TL (tam sayı)
  email: string;
  userName: string;
  userPhone: string;
  userAddress: string;
  userIp: string;
  basketLabel: string;
}

export async function createPaytrToken(
  input: PaytrTokenInput
): Promise<{ ok: true; token: string; merchantOid: string } | { ok: false; reason: string }> {
  const config = paytrConfig();
  if (!config) return { ok: false, reason: "paytr_not_configured" };

  const currency = config.currency;
  const testMode = config.testMode;
  const merchantOid = merchantOidFor(input.paymentId);
  const paymentAmount = Math.round(input.amount * 100);
  const email = input.email.replace(/[^\x20-\x7E]/g, "").slice(0, 100) || "musteri@uzio.com";
  const basket = JSON.stringify([[input.basketLabel.slice(0, 100), input.amount.toFixed(2), 1]]);
  const userBasket = Buffer.from(basket, "utf8").toString("base64");
  const noInstallment = "0";
  const maxInstallment = "0";

  const paytrToken = buildPaytrTokenHash({
    config,
    userIp: input.userIp,
    merchantOid,
    email,
    paymentAmount,
    userBasket,
    noInstallment,
    maxInstallment,
    currency,
    testMode,
  });

  const form = new URLSearchParams({
    merchant_id: config.merchantId,
    user_ip: input.userIp,
    merchant_oid: merchantOid,
    email,
    payment_amount: String(paymentAmount),
    paytr_token: paytrToken,
    user_basket: userBasket,
    debug_on: "0",
    no_installment: noInstallment,
    max_installment: maxInstallment,
    user_name: input.userName.slice(0, 60) || "UZIO Müşteri",
    user_address: input.userAddress.slice(0, 400) || "Türkiye",
    user_phone: input.userPhone.replace(/[^0-9+]/g, "").slice(0, 20) || "05555555555",
    merchant_ok_url: `${config.siteUrl}/odeme/sonuc?durum=basarili`,
    merchant_fail_url: `${config.siteUrl}/odeme/sonuc?durum=basarisiz`,
    timeout_limit: "30",
    currency,
    test_mode: testMode,
    lang: "tr",
  });

  try {
    const response = await fetch("https://www.paytr.com/odeme/api/get-token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as
      | { status?: string; token?: string; reason?: string }
      | null;
    if (data?.status === "success" && data.token) {
      return { ok: true, token: data.token, merchantOid };
    }
    console.error("[paytr] token alınamadı", data?.reason ?? response.status);
    return { ok: false, reason: data?.reason ?? "paytr_token_failed" };
  } catch (error) {
    console.error("[paytr] token isteği başarısız", error);
    return { ok: false, reason: "paytr_unreachable" };
  }
}

/** PayTR callback hash doğrulaması: base64(HMAC_SHA256(merchant_key, oid + salt + status + total_amount)) */
export function verifyPaytrCallback(params: {
  merchantOid: string;
  status: string;
  totalAmount: string;
  hash: string;
}): boolean {
  const config = paytrConfig();
  if (!config) return false;
  const expected = hmacBase64(
    config.merchantKey,
    params.merchantOid + config.merchantSalt + params.status + params.totalAmount
  );
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(params.hash, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
