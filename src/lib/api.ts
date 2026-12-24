import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, userFromToken, type SessionUser } from "@/lib/auth.server";

export function jsonError(
  status: number,
  error: string,
  message?: string
): NextResponse {
  return NextResponse.json({ ok: false, error, message }, { status });
}

export async function requestUser(request: NextRequest): Promise<SessionUser | null> {
  return userFromToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetch may omit Origin in some clients
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
