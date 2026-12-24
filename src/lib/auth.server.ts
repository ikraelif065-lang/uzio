import { cookies } from "next/headers";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { randomUUID } from "node:crypto";
import { dbGet, dbRun, nowIso } from "@/lib/db.server";

export const SESSION_COOKIE = "uzio_session";
const SESSION_DAYS = 30;
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;

export type UserRole = "customer" | "expert";

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone: string;
  city: string;
  createdAt: string;
}

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  name: string;
  phone: string;
  city: string;
  created_at: string;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  try {
    const expected = Buffer.from(hash, "hex");
    const actual = scryptSync(password, salt, 64);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function toSessionUser(row: UserRow): SessionUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    name: row.name,
    phone: row.phone,
    city: row.city,
    createdAt: row.created_at,
  };
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  return dbGet<UserRow>(
    "SELECT * FROM users WHERE lower(email) = lower(?)",
    email.trim()
  );
}

export async function findUserById(id: string): Promise<UserRow | undefined> {
  return dbGet<UserRow>("SELECT * FROM users WHERE id = ?", id);
}

export async function createSession(
  userId: string,
  now: Date = new Date()
): Promise<{ token: string; maxAge: number }> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expires = new Date(now.getTime() + SESSION_MS);
  await dbRun(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    tokenHash,
    userId,
    expires.toISOString(),
    now.toISOString()
  );
  return { token, maxAge: SESSION_MS / 1000 };
}

export async function deleteSessionByToken(token: string): Promise<void> {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await dbRun("DELETE FROM sessions WHERE token_hash = ?", tokenHash);
}

export async function userFromToken(
  token: string | undefined | null
): Promise<SessionUser | null> {
  if (!token) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = await dbGet<UserRow & { expires_at: string }>(
    `SELECT u.*, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`,
    tokenHash
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await dbRun("DELETE FROM sessions WHERE token_hash = ?", tokenHash);
    return null;
  }
  return toSessionUser(row);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return userFromToken(store.get(SESSION_COOKIE)?.value);
}

let demoSeeded = false;

/**
 * Geliştirme ortamında panelleri denemek için iki demo hesabı oluşturur.
 * Üretimde veya UZIO_SEED_DEMO=0 iken çalışmaz.
 */
export async function ensureDemoUsers(): Promise<void> {
  if (demoSeeded) return;
  demoSeeded = true;
  if (process.env.NODE_ENV === "production" || process.env.UZIO_SEED_DEMO === "0") return;

  try {
    const password = hashPassword("UzioDemo123!");
    const now = nowIso();
    const demo = [
      {
        email: "musteri@uzio.test",
        role: "customer" as const,
        name: "Elif Yılmaz",
        phone: "05324186290",
        city: "İstanbul",
      },
      {
        email: "uzman@uzio.test",
        role: "expert" as const,
        name: "Selin Aydın",
        phone: "05324186291",
        city: "İstanbul",
      },
    ];
    for (const item of demo) {
      if (await findUserByEmail(item.email)) continue;
      const id = randomUUID();
      await dbRun(
        "INSERT INTO users (id, email, password_hash, role, name, phone, city, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        id,
        item.email,
        password,
        item.role,
        item.name,
        item.phone,
        item.city,
        now
      );
      if (item.role === "expert") {
        await dbRun(
          `INSERT INTO experts (id, user_id, slug, title, category, location, bio, tc_no, school, experience_years, verified, tone, created_at)
           VALUES (?, ?, 'selin-aydin', 'Klinik Psikolog', 'danismanlik', 'İstanbul', ?, '10000000146', 'İstanbul Üniversitesi', 8, true, 'rose', ?)`,
          randomUUID(),
          id,
          "8 yıldır yetişkinlerle bireysel ve çift terapisi çalışıyorum.",
          now
        );
      }
    }
  } catch (error) {
    console.error("[auth] demo hesaplar oluşturulamadı", error);
  }
}

export function sessionCookie(maxAge: number = SESSION_MS / 1000) {
  return {
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
