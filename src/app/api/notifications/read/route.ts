import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser, sameOrigin } from "@/lib/api";
import { dbRun } from "@/lib/db.server";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return jsonError(403, "forbidden");
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");

  let body: { id?: unknown; all?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    /* boş gövde: tümü okundu sayılır */
  }

  try {
    if (typeof body.id === "string" && body.id) {
      await dbRun("UPDATE notifications SET read = true WHERE id = ? AND user_id = ?", body.id, user.id);
    } else if (body.all === true) {
      await dbRun("UPDATE notifications SET read = true WHERE user_id = ?", user.id);
    } else {
      return jsonError(400, "missing_fields");
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[panel] bildirim güncellenemedi", error);
    return jsonError(503, "storage_unavailable");
  }
}
