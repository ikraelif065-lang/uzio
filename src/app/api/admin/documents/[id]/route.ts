import { NextResponse, type NextRequest } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { ADMIN_COOKIE, isAdminConfigured, verifyAdminToken } from "@/lib/marketing/auth.server";
import { dbGet, uploadsDir } from "@/lib/db.server";

interface DocRow {
  id: string;
  file_name: string;
  original_name: string;
  mime: string;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAdminConfigured()) return NextResponse.json({ ok: false, error: "admin_not_configured" }, { status: 503 });
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifyAdminToken(token)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const doc = await dbGet<DocRow>(
    "SELECT id, file_name, original_name, mime FROM expert_documents WHERE id = ?",
    id
  );
  if (!doc) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });

  const headers = {
    "Content-Type": doc.mime || "application/octet-stream",
    "Content-Disposition": `attachment; filename="${path.basename(doc.file_name).replace(/[^a-zA-Z0-9._-]/g, "_")}"`,
    "Cache-Control": "no-store",
  };

  try {
    // Öncelik: veritabanındaki blob (sunucu dosya sistemi gerektirmez).
    const blob = await dbGet<{ data: Uint8Array }>(
      "SELECT data FROM document_blobs WHERE document_id = ?",
      doc.id
    );
    if (blob?.data) {
      return new NextResponse(new Uint8Array(blob.data), { status: 200, headers });
    }
    // Eski kayıtlar için dosya sistemi yedeği.
    const bytes = await fs.readFile(path.join(uploadsDir(), path.basename(doc.file_name)));
    return new NextResponse(new Uint8Array(bytes), { status: 200, headers });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return NextResponse.json({ ok: false, error: "file_missing" }, { status: 404 });
    console.error("[admin] belge okunamadı", error);
    return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
  }
}
