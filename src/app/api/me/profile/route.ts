import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { dbRun } from "@/lib/db.server";
import { findUserById } from "@/lib/auth.server";

export async function PATCH(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");

  let body: { name?: unknown; phone?: unknown; city?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonError(400, "invalid_json");
  }

  const errors: Record<string, string> = {};
  const name = typeof body.name === "string" ? body.name.trim() : user.name;
  const phone = typeof body.phone === "string" ? body.phone.trim() : user.phone;
  const city = typeof body.city === "string" ? body.city.trim().slice(0, 60) : user.city;

  if (name.length < 3) errors.name = "Ad soyadını gir.";
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (!/^0?5\d{9}$/.test(digits)) errors.phone = "Geçerli bir telefon numarası gir.";
  }
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, error: "validation_failed", errors }, { status: 400 });
  }

  try {
    await dbRun("UPDATE users SET name = ?, phone = ?, city = ? WHERE id = ?", name, phone, city, user.id);
    const row = await findUserById(user.id);
    return NextResponse.json({
      ok: true,
      profile: row
        ? { name: row.name, email: row.email, phone: row.phone, city: row.city }
        : { name, email: user.email, phone, city },
    });
  } catch (error) {
    console.error("[panel] profil güncellenemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
