import { NextResponse, type NextRequest } from "next/server";
import { getExpertPhotoBlob } from "@/lib/photos.server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  let photo: Awaited<ReturnType<typeof getExpertPhotoBlob>>;
  try {
    photo = await getExpertPhotoBlob(slug);
  } catch {
    return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
  }
  if (!photo) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  const body = new Uint8Array(photo.data);
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": photo.mime,
      "Content-Length": String(body.byteLength),
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      ETag: `"${photo.updatedAt}"`,
    },
  });
}
