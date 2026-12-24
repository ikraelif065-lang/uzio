import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, isAdminConfigured, verifyAdminToken } from "@/lib/marketing/auth.server";
import { listExpertApplications } from "@/lib/experts.server";

export async function GET(request: NextRequest) {
  if (!isAdminConfigured()) return NextResponse.json({ ok: false, error: "admin_not_configured" }, { status: 503 });
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifyAdminToken(token)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });

  try {
    const rows = await listExpertApplications();
    return NextResponse.json(
      {
        ok: true,
        applications: rows.map((row) => ({
          id: row.id,
          name: row.user_name ?? "",
          email: row.email,
          slug: row.slug,
          title: row.title,
          category: row.category,
          school: row.school,
          tcNo: row.tc_no,
          verified: Boolean(row.verified),
          createdAt: row.created_at,
          document: row.doc_id
            ? {
                id: row.doc_id,
                originalName: row.doc_original_name,
                mime: row.doc_mime,
                size: row.doc_size,
                status: row.doc_status,
              }
            : null,
        })),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[admin] uzman başvuruları okunamadı", error);
    return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
  }
}
