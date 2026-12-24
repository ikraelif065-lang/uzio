import { NextResponse, type NextRequest } from "next/server";
import { requestUser } from "@/lib/api";
import { ensureDemoUsers } from "@/lib/auth.server";

export async function GET(request: NextRequest) {
  await ensureDemoUsers();
  const user = await requestUser(request);
  return NextResponse.json(
    { ok: true, user },
    { headers: { "Cache-Control": "no-store" } }
  );
}
