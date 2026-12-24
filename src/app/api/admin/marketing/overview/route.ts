import { NextResponse, type NextRequest } from "next/server";
import { experts } from "@/lib/data/experts";
import { ADMIN_COOKIE, isAdminConfigured, verifyAdminToken } from "@/lib/marketing/auth.server";
import { EVENT_DEFINITIONS } from "@/lib/marketing/events";
import { computeMetrics } from "@/lib/marketing/metrics";
import { computeReferralStats } from "@/lib/marketing/referral";
import { readStore } from "@/lib/marketing/store.server";

export async function GET(request: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "admin_not_configured" },
      { status: 503 }
    );
  }
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const store = await readStore();
    const metrics = computeMetrics(store.events);
    const referrals = computeReferralStats(
      store.events,
      experts.map((expert) => ({ slug: expert.slug, name: expert.name }))
    );

    return NextResponse.json(
      {
        ok: true,
        generatedAt: new Date().toISOString(),
        metrics,
        events: [...store.events].reverse().slice(0, 100),
        totalEvents: store.events.length,
        rules: store.rules,
        referrals,
        definitions: EVENT_DEFINITIONS,
        integrations: {
          storage: process.env.DATABASE_URL ? "postgres" : "sqlite",
          accounts: "not_connected",
          payments: "not_connected",
          bookings: "not_connected",
          databaseRls: "not_connected",
          adPlatforms: "not_connected",
          webhook: process.env.UZIO_WEBHOOK_SECRET ? "configured" : "not_configured",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[marketing] admin özeti okunamadı", error);
    return NextResponse.json(
      { ok: false, error: "storage_unavailable" },
      { status: 503 }
    );
  }
}
