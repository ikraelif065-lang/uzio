import { randomUUID } from "node:crypto";
import { dbAll, dbGet, dbRun, nowIso } from "@/lib/db.server";
import { getDbExpertRow } from "@/lib/experts.server";
import { getServiceAny } from "@/lib/services.server";
import { getExpert as getMockExpert } from "@/lib/data/experts";

const WEEKDAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

export interface SlotView {
  time: string;
  available: boolean;
}

export interface DayView {
  date: string;
  weekday: string;
  label: string;
  slots: SlotView[];
}

function isoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const SLOT_TIMES = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

export const DEFAULT_WEEK_TIMES = ["10:00", "11:00", "14:00", "15:00"];

async function weekdayTimes(slug: string): Promise<Map<number, string[]>> {
  const map = new Map<number, string[]>();
  const mock = getMockExpert(slug);
  if (mock) {
    for (const day of mock.availability) {
      const index = WEEKDAYS.indexOf(day.day);
      if (index >= 0) {
        map.set(
          index,
          day.slots.filter((slot) => slot.available).map((slot) => slot.time)
        );
      }
    }
    return map;
  }
  const row = await getDbExpertRow(slug);
  if (!row) return map;
  const stored = await dbAll<{ weekday: number; times: string }>(
    "SELECT weekday, times FROM availabilities WHERE expert_slug = ?",
    slug
  );
  if (stored.length === 0) {
    for (const index of [1, 2, 3, 4, 5]) map.set(index, [...DEFAULT_WEEK_TIMES]);
    return map;
  }
  for (const item of stored) {
    try {
      const parsed: unknown = typeof item.times === "string" ? JSON.parse(item.times) : item.times;
      const times = Array.isArray(parsed)
        ? parsed.filter((time): time is string => typeof time === "string" && /^\d{2}:\d{2}$/.test(time))
        : [];
      if (times.length > 0) map.set(item.weekday, times);
    } catch {
      /* bozuk kayıt yoksayılır */
    }
  }
  return map;
}

/** Uzman paneli için haftalık takvim (Pzt–Paz). Örnek uzmanlar salt okunurdur. */
export async function getEditableSchedule(slug: string): Promise<{
  editable: boolean;
  days: { weekday: number; day: string; times: string[]; knownTimes: string[] }[];
}> {
  const mock = getMockExpert(slug);
  const map = await weekdayTimes(slug);
  const dbRow = mock ? undefined : await getDbExpertRow(slug);
  const order = [1, 2, 3, 4, 5, 6, 0];
  return {
    editable: !mock && Boolean(dbRow),
    days: order.map((weekday) => ({
      weekday,
      day: WEEKDAYS[weekday],
      times: map.get(weekday) ?? [],
      knownTimes: SLOT_TIMES,
    })),
  };
}

export async function setDbAvailability(
  slug: string,
  entries: { weekday: number; times: string[] }[]
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (getMockExpert(slug) || !(await getDbExpertRow(slug))) {
    return { ok: false, error: "not_editable" };
  }
  const cleaned: { weekday: number; times: string[] }[] = [];
  for (const entry of entries) {
    if (!Number.isInteger(entry.weekday) || entry.weekday < 0 || entry.weekday > 6) {
      return { ok: false, error: "invalid_weekday" };
    }
    const unique = [...new Set(entry.times)].sort();
    for (const time of unique) {
      if (!SLOT_TIMES.includes(time)) return { ok: false, error: "invalid_time" };
    }
    cleaned.push({ weekday: entry.weekday, times: unique });
  }
  await dbRun("DELETE FROM availabilities WHERE expert_slug = ?", slug);
  for (const entry of cleaned) {
    if (entry.times.length === 0) continue;
    await dbRun(
      "INSERT INTO availabilities (expert_slug, weekday, times) VALUES (?, ?, ?)",
      slug,
      entry.weekday,
      JSON.stringify(entry.times)
    );
  }
  return { ok: true };
}

async function bookedSlots(slug: string, date: string): Promise<Set<string>> {
  const rows = await dbAll<{ time: string }>(
    "SELECT time FROM appointments WHERE expert_slug = ? AND date = ? AND status != 'cancelled'",
    slug,
    date
  );
  return new Set(rows.map((row) => row.time));
}

export async function getWeeklyTemplate(slug: string): Promise<{ day: string; times: string[] }[]> {
  const map = await weekdayTimes(slug);
  return [1, 2, 3, 4, 5, 6, 0]
    .filter((index) => map.has(index))
    .map((index) => ({ day: WEEKDAYS[index], times: map.get(index) ?? [] }));
}

export async function getAvailability(slug: string, days = 14): Promise<DayView[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const timesByWeekday = await weekdayTimes(slug);
  if (timesByWeekday.size === 0) return [];

  const result: DayView[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const times = timesByWeekday.get(date.getDay());
    if (!times || times.length === 0) continue;
    const iso = isoDate(date);
    const booked = await bookedSlots(slug, iso);
    const slots = times.map((time) => ({ time, available: !booked.has(time) }));
    if (slots.every((slot) => !slot.available)) continue;
    result.push({
      date: iso,
      weekday: WEEKDAYS[date.getDay()],
      label: new Intl.DateTimeFormat("tr-TR", {
        day: "numeric",
        month: "short",
      })
        .format(date)
        .replace(".", ""),
      slots,
    });
    if (result.length >= 7) break;
  }
  return result;
}

export async function validateSlot(
  slug: string,
  date: string,
  time: string
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return { ok: false, message: "Geçersiz tarih veya saat." };
  }
  const today = isoDate(new Date());
  if (date < today) return { ok: false, message: "Geçmiş bir tarihe randevu alınamaz." };
  const days = await getAvailability(slug, 21);
  const day = days.find((item) => item.date === date);
  if (!day) return { ok: false, message: "Bu tarihte uzman müsait değil." };
  const slot = day.slots.find((item) => item.time === time);
  if (!slot) return { ok: false, message: "Bu saat uzmanın çalışma saatleri dışında." };
  if (!slot.available) return { ok: false, message: "Bu saat dolu. Lütfen başka bir saat seç." };
  return { ok: true };
}

export interface AppointmentRow {
  id: string;
  customer_id: string;
  expert_slug: string;
  service_slug: string;
  date: string;
  time: string;
  duration_min: number;
  price: number;
  status: "pending_payment" | "confirmed" | "completed" | "cancelled";
  referral_code: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  created_at: string;
}

export interface PurchaseRow {
  id: string;
  customer_id: string;
  expert_slug: string;
  service_slug: string;
  package_id: string;
  package_name: string;
  total_sessions: number;
  used_sessions: number;
  amount: number;
  status: "pending_payment" | "paid" | "cancelled";
  referral_code: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  created_at: string;
  expires_at: string;
}

export interface PaymentRow {
  id: string;
  user_id: string;
  kind: "appointment" | "purchase";
  ref_id: string;
  amount: number;
  provider: string;
  provider_ref: string | null;
  status: "pending" | "succeeded" | "failed";
  created_at: string;
  paid_at: string | null;
}

export interface CreateAppointmentInput {
  customerId: string;
  expertSlug: string;
  serviceSlug: string;
  date: string;
  time: string;
  referralCode?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export async function createAppointment(
  input: CreateAppointmentInput
): Promise<{ ok: true; id: string } | { ok: false; error: string; message: string }> {
  const service = await getServiceAny(input.serviceSlug);
  if (!service || service.expertSlug !== input.expertSlug) {
    return { ok: false, error: "service_not_found", message: "Hizmet bulunamadı." };
  }
  const slot = await validateSlot(input.expertSlug, input.date, input.time);
  if (!slot.ok) return { ok: false, error: "slot_unavailable", message: slot.message };

  const id = randomUUID();
  await dbRun(
    `INSERT INTO appointments (id, customer_id, expert_slug, service_slug, date, time, duration_min, price, status, referral_code, utm_source, utm_medium, utm_campaign, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending_payment', ?, ?, ?, ?, ?)`,
    id,
    input.customerId,
    input.expertSlug,
    input.serviceSlug,
    input.date,
    input.time,
    service.durationMin,
    service.price,
    input.referralCode ?? null,
    input.utmSource ?? null,
    input.utmMedium ?? null,
    input.utmCampaign ?? null,
    nowIso()
  );
  return { ok: true, id };
}

export async function getAppointment(id: string): Promise<AppointmentRow | undefined> {
  return dbGet<AppointmentRow>("SELECT * FROM appointments WHERE id = ?", id);
}

export async function getPurchase(id: string): Promise<PurchaseRow | undefined> {
  return dbGet<PurchaseRow>("SELECT * FROM purchases WHERE id = ?", id);
}

export async function getPayment(id: string): Promise<PaymentRow | undefined> {
  return dbGet<PaymentRow>("SELECT * FROM payments WHERE id = ?", id);
}

export async function listCustomerAppointments(customerId: string): Promise<AppointmentRow[]> {
  return dbAll<AppointmentRow>(
    "SELECT * FROM appointments WHERE customer_id = ? ORDER BY date DESC, time DESC",
    customerId
  );
}

export async function listCustomerPurchases(customerId: string): Promise<PurchaseRow[]> {
  return dbAll<PurchaseRow>(
    "SELECT * FROM purchases WHERE customer_id = ? ORDER BY created_at DESC",
    customerId
  );
}

export async function listExpertAppointments(
  expertSlug: string
): Promise<(AppointmentRow & { customer_name: string })[]> {
  return dbAll<AppointmentRow & { customer_name: string }>(
    `SELECT a.*, u.name AS customer_name FROM appointments a JOIN users u ON u.id = a.customer_id
     WHERE a.expert_slug = ? ORDER BY a.date DESC, a.time DESC`,
    expertSlug
  );
}

export async function createPurchase(input: {
  customerId: string;
  serviceSlug: string;
  packageId: string;
  referralCode?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}): Promise<{ ok: true; id: string; amount: number } | { ok: false; error: string; message: string }> {
  const service = await getServiceAny(input.serviceSlug);
  if (!service) return { ok: false, error: "service_not_found", message: "Hizmet bulunamadı." };
  const pkg = service.packages.find((item) => item.id === input.packageId);
  if (!pkg) return { ok: false, error: "package_not_found", message: "Paket bulunamadı." };
  const id = randomUUID();
  const expires = new Date();
  expires.setDate(expires.getDate() + 90);
  await dbRun(
    `INSERT INTO purchases (id, customer_id, expert_slug, service_slug, package_id, package_name, total_sessions, used_sessions, amount, status, referral_code, utm_source, utm_medium, utm_campaign, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'pending_payment', ?, ?, ?, ?, ?, ?)`,
    id,
    input.customerId,
    service.expertSlug,
    service.slug,
    pkg.id,
    pkg.name,
    pkg.sessions,
    pkg.price,
    input.referralCode ?? null,
    input.utmSource ?? null,
    input.utmMedium ?? null,
    input.utmCampaign ?? null,
    nowIso(),
    expires.toISOString()
  );
  return { ok: true, id, amount: pkg.price };
}

export function paymentProvider(): string {
  const value = (process.env.PAYMENT_PROVIDER ?? "").trim().toLowerCase();
  if (value) return value;
  return process.env.NODE_ENV === "production" ? "" : "test";
}

export async function createPayment(
  userId: string,
  kind: "appointment" | "purchase",
  refId: string,
  amount: number
): Promise<PaymentRow> {
  const id = randomUUID();
  const provider = paymentProvider() || "none";
  await dbRun(
    `INSERT INTO payments (id, user_id, kind, ref_id, amount, provider, provider_ref, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, 'pending', ?)`,
    id,
    userId,
    kind,
    refId,
    amount,
    provider,
    nowIso()
  );
  return (await getPayment(id))!;
}
