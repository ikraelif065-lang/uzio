import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser } from "@/lib/api";
import {
  getEditableSchedule,
  listExpertAppointments,
} from "@/lib/booking.server";
import { dbAll } from "@/lib/db.server";
import { getDbExpertRowByUser } from "@/lib/experts.server";
import { getExpertPhotoUrl } from "@/lib/photos.server";
import { getServicesByExpert } from "@/lib/data/services";
import { listEditableServicesForExpert } from "@/lib/services.server";
import { COMMISSION_RATE } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");
  if (user.role !== "expert") return jsonError(403, "expert_only");

  const expert = await getDbExpertRowByUser(user.id);
  if (!expert) return jsonError(404, "expert_profile_missing");

  try {
    const appointments = (await listExpertAppointments(expert.slug)).map((item) => ({
      id: item.id,
      customerName: item.customer_name,
      serviceSlug: item.service_slug,
      date: item.date,
      time: item.time,
      price: item.price,
      status: item.status,
    }));
    const mockServices = getServicesByExpert(expert.slug);
    const services =
      mockServices.length > 0
        ? mockServices.map((service) => ({
            id: "",
            slug: service.slug,
            title: service.title,
            price: service.price,
            category: service.category,
            summary: service.summary,
            durationMin: service.durationMin,
            format: service.format,
            description: service.description.join("\n\n"),
            includes: service.includes.join("\n"),
            editable: false,
          }))
        : (await listEditableServicesForExpert(expert.slug)).map((row) => ({
            id: row.id,
            slug: row.service.slug,
            title: row.service.title,
            price: row.service.price,
            category: row.service.category,
            summary: row.service.summary,
            durationMin: row.service.durationMin,
            format: row.service.format,
            description: row.service.description.join("\n\n"),
            includes: row.service.includes.join("\n"),
            editable: true,
          }));
    const completed = appointments.filter((item) => item.status === "completed");
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const monthlyGross = completed
      .filter((item) => item.date.startsWith(monthKey))
      .reduce((sum, item) => sum + item.price, 0);
    const weekly: { day: string; value: number }[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(now);
      date.setDate(now.getDate() - offset);
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      weekly.push({
        day: new Intl.DateTimeFormat("tr-TR", { weekday: "short" }).format(date).replace(".", ""),
        value: completed
          .filter((item) => item.date === iso)
          .reduce((sum, item) => sum + item.price, 0),
      });
    }
    const notifications = await dbAll<{ id: string; title: string; body: string; kind: string; read: boolean | number; created_at: string }>(
      "SELECT id, title, body, kind, read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20",
      user.id
    );

    return NextResponse.json(
      {
        ok: true,
        profile: {
          name: expert.user_name ?? user.name,
          email: user.email,
          title: expert.title,
          bio: expert.bio,
          location: expert.location,
          category: expert.category,
          school: expert.school,
          verified: Boolean(expert.verified),
          slug: expert.slug,
          tone: expert.tone,
          photo: (await getExpertPhotoUrl(expert.slug)) ?? null,
          experienceYears: expert.experience_years,
          createdAt: expert.created_at.slice(0, 10),
        },
        services,
        appointments,
        weekly,
        stats: {
          monthlyGross,
          commission: Math.round(monthlyGross * COMMISSION_RATE),
          net: monthlyGross - Math.round(monthlyGross * COMMISSION_RATE),
          completedCount: completed.length,
          upcomingCount: appointments.filter((item) => item.status === "confirmed").length,
        },
        schedule: await getEditableSchedule(expert.slug),
        notifications: notifications.map((row) => ({
          id: row.id,
          title: row.title,
          body: row.body,
          kind: row.kind,
          read: Boolean(row.read),
          date: row.created_at.slice(0, 10),
        })),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[expert] panel verileri okunamadı", error);
    return jsonError(503, "storage_unavailable");
  }
}
