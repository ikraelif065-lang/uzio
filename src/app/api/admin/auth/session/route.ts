import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  isAdminConfigured,
  verifyAdminToken,
} from "@/lib/marketing/auth.server";

export async function GET(request: NextRequest) {
  const configured = isAdminConfigured();
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const authenticated = configured && verifyAdminToken(token);
  return NextResponse.json(
    { ok: true, configured, authenticated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
