import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isAdminConfigured, verifyAdminToken } from "@/lib/marketing/auth.server";
import { validateReferralRule } from "@/lib/marketing/referral";
import { readStore, replaceRules } from "@/lib/marketing/store.server";
import type { ReferralRule } from "@/lib/marketing/types";

const MAX_RULES = 20;

function isAuthorized(request: NextRequest): boolean {
  if (!isAdminConfigured()) return false;
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  return verifyAdminToken(token);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  try {
    const store = await readStore();
    return NextResponse.json({ ok: true, rules: store.rules });
  } catch (error) {
    console.error("[marketing] kurallar okunamadı", error);
    return NextResponse.json(
      { ok: false, error: "storage_unavailable" },
      { status: 503 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  const rawRules =
    body && typeof body === "object" && Array.isArray((body as { rules?: unknown }).rules)
      ? ((body as { rules: unknown[] }).rules)
      : null;

  if (!rawRules) {
    return NextResponse.json({ ok: false, error: "invalid_rules" }, { status: 400 });
  }
  if (rawRules.length > MAX_RULES) {
    return NextResponse.json(
      { ok: false, error: "too_many_rules", message: `En fazla ${MAX_RULES} kural olabilir.` },
      { status: 400 }
    );
  }

  const seenIds = new Set<string>();
  const cleaned: ReferralRule[] = [];
  const errors: string[] = [];
  const now = new Date().toISOString();

  for (const [index, raw] of rawRules.entries()) {
    const validation = validateReferralRule(raw);
    if (!validation.ok) {
      errors.push(`Kural ${index + 1}: ${validation.errors.join(" ")}`);
      continue;
    }
    const record = raw as Record<string, unknown>;
    const rawId = typeof record.id === "string" ? record.id.trim() : "";
    const id = rawId && /^[a-zA-Z0-9-]{1,60}$/.test(rawId) ? rawId : `rule-${Date.now()}-${index}`;
    if (seenIds.has(id)) {
      errors.push(`Kural ${index + 1}: yinelenen kimlik.`);
      continue;
    }
    seenIds.add(id);
    cleaned.push({
      id,
      title: (record.title as string).trim().slice(0, 120),
      description: (record.description as string).trim().slice(0, 400),
      type: record.type as ReferralRule["type"],
      value: record.value as number,
      condition: record.condition as ReferralRule["condition"],
      active: record.active as boolean,
      updatedAt: now,
    });
  }

  if (errors.length > 0) {
    return NextResponse.json(
      { ok: false, error: "validation_failed", errors },
      { status: 400 }
    );
  }

  try {
    const rules = await replaceRules(cleaned);
    return NextResponse.json({ ok: true, rules });
  } catch (error) {
    console.error("[marketing] kurallar kaydedilemedi", error);
    return NextResponse.json(
      { ok: false, error: "storage_unavailable" },
      { status: 503 }
    );
  }
}
