import { NextResponse, type NextRequest } from "next/server";
import { appendEventIdempotent } from "@/lib/marketing/store.server";
import {
  mapWebhookEvent,
  verifyWebhookSignature,
} from "@/lib/marketing/webhook";

const MAX_BODY_BYTES = 16384;

/**
 * Ödeme / rezervasyon / hesap sağlayıcıları için imzalı webhook sözleşmesi.
 * Header: `x-uzio-signature: t=<unix>,v1=<hmac-sha256-hex>`
 * İmza: HMAC_SHA256(UZIO_WEBHOOK_SECRET, `${t}.${rawBody}`)
 *
 * Sağlayıcı bağlı değildir; sır tanımlı değilse 503, imza geçersizse 401.
 * Doğrulanan olaylar `verified: true` ve idempotency anahtarıyla kaydedilir.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.UZIO_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "webhook_not_configured" },
      { status: 503 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "payload_too_large" }, { status: 413 });
  }

  let rawBody = "";
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }
  if (rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "payload_too_large" }, { status: 413 });
  }

  const signature = verifyWebhookSignature(
    secret,
    request.headers.get("x-uzio-signature"),
    rawBody
  );
  if (!signature.ok) {
    return NextResponse.json(
      { ok: false, error: signature.code },
      { status: 401 }
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const mapped = mapWebhookEvent(parsed);
  if (!mapped.ok) {
    return NextResponse.json(
      { ok: false, error: mapped.code, message: mapped.message },
      { status: 400 }
    );
  }

  const { name, idempotencyKey, data } = mapped.event;
  try {
    const result = await appendEventIdempotent({
      name,
      ...data,
      verified: true,
      idempotencyKey,
    });
    return NextResponse.json(
      { ok: true, duplicate: result.duplicate, id: result.event.id },
      { status: 202 }
    );
  } catch (error) {
    console.error("[marketing] webhook olayı kaydedilemedi", error);
    return NextResponse.json(
      { ok: false, error: "storage_unavailable" },
      { status: 503 }
    );
  }
}
