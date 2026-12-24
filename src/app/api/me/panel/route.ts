import { NextResponse, type NextRequest } from "next/server";
import { jsonError, requestUser } from "@/lib/api";
import {
  listCustomerAppointments,
  listCustomerPurchases,
} from "@/lib/booking.server";
import { dbAll } from "@/lib/db.server";
import { getExpertAny } from "@/lib/experts.server";
import { getExpertPhotoUrl } from "@/lib/photos.server";
import { getServiceAny } from "@/lib/services.server";

interface NotificationRow {
  id: string;
  title: string;
  body: string;
  kind: string;
  read: boolean | number;
  created_at: string;
}

async function expertInfo(slug: string) {
  const expert = await getExpertAny(slug);
  return {
    expertName: expert?.name ?? slug,
    expertTitle: expert?.title ?? "",
    expertTone: expert?.tone ?? "navy",
    expertPhoto: (await getExpertPhotoUrl(slug)) ?? null,
  };
}

export async function GET(request: NextRequest) {
  const user = await requestUser(request);
  if (!user) return jsonError(401, "unauthorized");

  try {
    const appointments = await listCustomerAppointments(user.id);
    const reviews = await dbAll<{ appointment_id: string }>(
      "SELECT appointment_id FROM reviews WHERE customer_id = ?",
      user.id
    );
    const reviewedIds = new Set(reviews.map((row) => row.appointment_id));
    const purchases = await listCustomerPurchases(user.id);
    const favorites = await dbAll<{ expert_slug: string }>(
      "SELECT expert_slug FROM favorites WHERE user_id = ? ORDER BY created_at DESC",
      user.id
    );
    const notifications = await dbAll<NotificationRow>(
      "SELECT id, title, body, kind, read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
      user.id
    );

    return NextResponse.json(
      {
        ok: true,
        profile: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          city: user.city,
          memberSince: user.createdAt.slice(0, 10),
        },
        appointments: await Promise.all(
          appointments.map(async (item) => ({
            id: item.id,
            expertSlug: item.expert_slug,
            serviceSlug: item.service_slug,
            serviceTitle: (await getServiceAny(item.service_slug))?.title ?? "Hizmet",
            ...(await expertInfo(item.expert_slug)),
            date: item.date,
            time: item.time,
            durationMin: item.duration_min,
            price: item.price,
            status: item.status,
            reviewed: reviewedIds.has(item.id),
          }))
        ),
        purchases: await Promise.all(
          purchases.map(async (item) => ({
            id: item.id,
            expertSlug: item.expert_slug,
            serviceSlug: item.service_slug,
            serviceTitle: (await getServiceAny(item.service_slug))?.title ?? "Hizmet",
            ...(await expertInfo(item.expert_slug)),
            packageName: item.package_name,
            totalSessions: item.total_sessions,
            usedSessions: item.used_sessions,
            amount: item.amount,
            status: item.status,
            purchasedAt: item.created_at.slice(0, 10),
            expiresAt: item.expires_at.slice(0, 10),
          }))
        ),
        favorites: await Promise.all(
          favorites.map(async (row) => {
            const expert = await getExpertAny(row.expert_slug);
            return {
              slug: row.expert_slug,
              name: expert?.name ?? row.expert_slug,
              title: expert?.title ?? "",
              tone: expert?.tone ?? "navy",
              rating: expert?.rating ?? 0,
              reviewCount: expert?.reviewCount ?? 0,
              photo: (await getExpertPhotoUrl(row.expert_slug)) ?? null,
            };
          })
        ),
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
    console.error("[panel] müşteri verileri okunamadı", error);
    return jsonError(503, "storage_unavailable");
  }
}
