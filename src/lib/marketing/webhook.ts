import { createHmac, timingSafeEqual } from "node:crypto";
import type { ServerOnlyEventName } from "./types.ts";

/**
 * Sunucu tarafı doğrulama sözleşmesi: ödeme, rezervasyon ve hesap
 * sağlayıcıları bu webhook'a imzalı olay gönderir. Yalnızca imzası doğrulanan
 * istekler analitik olayına dönüştürülür. Sağlayıcı bu sürümde bağlı değildir.
 */

export const WEBHOOK_TOLERANCE_SECONDS = 300;

export interface ParsedSignature {
  timestamp: number;
  signature: string;
}

/** Header biçimi: `t=<unix-saniye>,v1=<hex>` */
export function parseSignatureHeader(header: string | null | undefined): ParsedSignature | null {
  if (!header) return null;
  let timestamp: number | null = null;
  let signature: string | null = null;
  for (const part of header.split(",")) {
    const [key, value] = part.trim().split("=");
    if (!key || !value) continue;
    if (key === "t") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) timestamp = parsed;
    } else if (key === "v1") {
      signature = value;
    }
  }
  if (timestamp === null || !signature || !/^[a-f0-9]{64}$/i.test(signature)) {
    return null;
  }
  return { timestamp, signature: signature.toLowerCase() };
}

export function computeSignature(
  secret: string,
  timestamp: number,
  rawBody: string
): string {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
}

export interface SignatureCheck {
  ok: boolean;
  code?: "invalid_signature" | "expired_signature" | "missing_signature";
}

export function verifyWebhookSignature(
  secret: string,
  header: string | null | undefined,
  rawBody: string,
  now: number = Math.floor(Date.now() / 1000)
): SignatureCheck {
  const parsed = parseSignatureHeader(header);
  if (!parsed) return { ok: false, code: "missing_signature" };
  if (Math.abs(now - parsed.timestamp) > WEBHOOK_TOLERANCE_SECONDS) {
    return { ok: false, code: "expired_signature" };
  }
  const expected = computeSignature(secret, parsed.timestamp, rawBody);
  const a = Buffer.from(parsed.signature, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, code: "invalid_signature" };
  }
  return { ok: true };
}

export interface WebhookEventData {
  visitorId?: string;
  category?: string;
  expertSlug?: string;
  serviceSlug?: string;
  referralCode?: string;
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  amount?: number;
}

export interface MappedWebhookEvent {
  name: ServerOnlyEventName;
  idempotencyKey: string;
  data: WebhookEventData;
}

const TYPE_MAP: Record<string, ServerOnlyEventName> = {
  "payment.succeeded": "payment_succeeded",
  "booking.completed": "booking_completed",
  "expert.signup": "expert_signup",
  "customer.signup": "customer_signup",
};

const SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;
const VISITOR_PATTERN = /^[a-zA-Z0-9-]{8,64}$/;

function cleanString(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

export type WebhookMapResult =
  | { ok: true; event: MappedWebhookEvent }
  | { ok: false; code: string; message: string };

/**
 * Sağlayıcı olayını iç olaya çevirir. Yalnızca bilinen türleri kabul eder;
 * alanları temizler ve kişisel veri alanlarını düşürür.
 */
export function mapWebhookEvent(raw: unknown): WebhookMapResult {
  if (!raw || typeof raw !== "object") {
    return { ok: false, code: "invalid_payload", message: "Geçersiz gövde." };
  }
  const payload = raw as Record<string, unknown>;
  const id = cleanString(payload.id, 100);
  const type = cleanString(payload.type, 60);
  if (!id) {
    return { ok: false, code: "invalid_id", message: "Olay kimliği eksik." };
  }
  if (!type || !(type in TYPE_MAP)) {
    return { ok: false, code: "unknown_type", message: "Bilinmeyen sağlayıcı olay türü." };
  }
  const rawData =
    payload.data && typeof payload.data === "object"
      ? (payload.data as Record<string, unknown>)
      : {};
  const data: WebhookEventData = {};
  const visitorId = cleanString(rawData.visitorId, 64);
  if (visitorId && VISITOR_PATTERN.test(visitorId)) data.visitorId = visitorId;
  for (const key of ["category", "expertSlug", "serviceSlug"] as const) {
    const value = cleanString(rawData[key], 80);
    if (value && SLUG_PATTERN.test(value)) data[key] = value;
  }
  const referralCode = cleanString(rawData.referralCode, 80);
  if (referralCode) data.referralCode = referralCode.toUpperCase();
  for (const key of ["source", "medium", "campaign", "content"] as const) {
    const value = cleanString(rawData[key], 100);
    if (value) data[key] = value;
  }
  if (
    typeof rawData.amount === "number" &&
    Number.isFinite(rawData.amount) &&
    rawData.amount >= 0
  ) {
    data.amount = rawData.amount;
  }
  return {
    ok: true,
    event: { name: TYPE_MAP[type], idempotencyKey: `webhook:${id}`, data },
  };
}
