import { NextResponse, type NextRequest } from "next/server";
import { jsonError, sameOrigin } from "@/lib/api";
import {
  createSession,
  ensureDemoUsers,
  findUserByEmail,
  SESSION_COOKIE,
  sessionCookie,
  toSessionUser,
  verifyPassword,
} from "@/lib/auth.server";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return jsonError(400, "invalid_json");
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) {
    return jsonError(400, "missing_fields", "E-posta ve şifre gerekli.");
  }

  await ensureDemoUsers();
  const row = await findUserByEmail(email);
  // Kullanıcı yoksa da şifre doğrulaması yaparak zamanlama farkını azalt.
  const valid = row ? verifyPassword(password, row.password_hash) : verifyPassword(password, "x:00");
  if (!row || !valid) {
    return jsonError(401, "invalid_credentials", "E-posta veya şifre hatalı.");
  }

  const session = await createSession(row.id);
  const response = NextResponse.json({ ok: true, user: toSessionUser(row) });
  response.cookies.set({ ...sessionCookie(session.maxAge), name: SESSION_COOKIE, value: session.token });
  return response;
}
