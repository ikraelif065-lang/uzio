import { NextResponse, type NextRequest } from "next/server";
import { jsonError } from "@/lib/api";
import { getAvailability } from "@/lib/booking.server";
import { getExpertAny } from "@/lib/experts.server";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("expert")?.trim() ?? "";
  if (!slug) return jsonError(400, "missing_expert");
  const expert = await getExpertAny(slug);
  if (!expert) return jsonError(404, "expert_not_found");
  try {
    const days = await getAvailability(slug);
    return NextResponse.json(
      { ok: true, days },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[booking] müsaitlik okunamadı", error);
    return jsonError(503, "storage_unavailable");
  }
}
