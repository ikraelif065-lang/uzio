import { NextResponse, type NextRequest } from "next/server";
import { validateClientEvent } from "@/lib/marketing/events";
import { appendEvent } from "@/lib/marketing/store.server";

const MAX_BODY_BYTES = 4096;

/* Basit bellek içi hız sınırı: ziyaretçi başına dakikada 120 olay. */
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 120;
const hits = new Map<string, number[]>();

function isRateLimited(visitorId: string, now: number = Date.now()): boolean {
  const recent = (hits.get(visitorId) ?? []).filter(
    (time) => now - time < RATE_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT) {
    hits.set(visitorId, recent);
    return true;
  }
  recent.push(now);
  hits.set(visitorId, recent);
  if (hits.size > 5000) {
    const oldest = hits.keys().next().value;
    if (oldest) hits.delete(oldest);
  }
  return false;
}

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "payload_too_large" },
      { status: 413 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_json" },
      { status: 400 }
    );
  }

  const result = validateClientEvent(raw);
  if (!result.ok) {
    const status = result.code === "server_only_event" ? 403 : 400;
    return NextResponse.json(
      { ok: false, error: result.code, message: result.message },
      { status }
    );
  }

  const event = result.event;
  if (isRateLimited(event.visitorId)) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429 }
    );
  }

  const attribution = event.attribution;
  try {
    await appendEvent({
      name: event.name,
      visitorId: event.visitorId,
      path: event.path,
      category: event.category,
      expertSlug: event.expertSlug,
      serviceSlug: event.serviceSlug,
      referralCode: (event.referralCode ?? attribution?.ref ?? "").toUpperCase() || undefined,
      source: attribution?.source || undefined,
      medium: attribution?.medium || undefined,
      campaign: attribution?.campaign || undefined,
      content: attribution?.content || undefined,
    });
  } catch (error) {
    console.error("[marketing] olay kaydedilemedi", error);
    return NextResponse.json(
      { ok: false, error: "storage_unavailable" },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 202 });
}
