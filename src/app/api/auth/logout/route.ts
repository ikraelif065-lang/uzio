import { NextResponse, type NextRequest } from "next/server";
import { jsonError, sameOrigin } from "@/lib/api";
import { deleteSessionByToken, SESSION_COOKIE, sessionCookie } from "@/lib/auth.server";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) await deleteSessionByToken(token);
  const response = NextResponse.json({ ok: true });
  response.cookies.set({ ...sessionCookie(0), name: SESSION_COOKIE, value: "" });
  return response;
}
