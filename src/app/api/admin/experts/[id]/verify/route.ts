import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isAdminConfigured, verifyAdminToken } from "@/lib/marketing/auth.server";
import { setExpertVerified } from "@/lib/experts.server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminConfigured()) return NextResponse.json({ ok: false, error: "admin_not_configured" }, { status: 503 });
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifyAdminToken(token)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) {
        return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
    }
  }

  let body: { approved?: unknown };
  try {
    body = (await request.json()) as { approved?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (typeof body.approved !== "boolean") {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const { id } = await context.params;
  try {
    const updated = await setExpertVerified(id, body.approved);
    if (!updated) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
    return NextResponse.json({ ok: true, verified: body.approved });
  } catch (error) {
    console.error("[admin] doğrulama güncellenemedi", error);
    return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
  }
}
