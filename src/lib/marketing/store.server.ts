import { randomUUID } from "node:crypto";
import { dbAll, dbGet, dbRun, nowIso } from "@/lib/db.server";
import type { EventName, ReferralRule, StoredEvent } from "@/lib/marketing/types";
import { DEFAULT_REFERRAL_RULES } from "@/lib/marketing/referral";

/**
 * Pazarlama olayları ve referans kuralları veritabanında saklanır
 * (`marketing_events`, `referral_rules`). Yerelde SQLite, üretimde PostgreSQL.
 * Veriler yalnızca sunucuda tutulur; istemciye ham döküm dışında kişisel veri
 * taşınmaz.
 */

const MAX_EVENTS = 5000;

export interface MarketingStore {
  events: StoredEvent[];
  rules: ReferralRule[];
  updatedAt: string;
}

interface EventRow {
  id: string;
  name: EventName;
  occurred_at: string;
  visitor_id: string | null;
  path: string | null;
  category: string | null;
  expert_slug: string | null;
  service_slug: string | null;
  referral_code: string | null;
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  verified: boolean | number;
  amount: number | null;
  idempotency_key: string | null;
}

interface RuleRow {
  id: string;
  title: string;
  description: string;
  type: ReferralRule["type"];
  value: number;
  condition: ReferralRule["condition"];
  active: boolean | number;
  updated_at: string;
}

function rowToEvent(row: EventRow): StoredEvent {
  return {
    id: row.id,
    name: row.name,
    occurredAt: row.occurred_at,
    visitorId: row.visitor_id ?? undefined,
    path: row.path ?? undefined,
    category: row.category ?? undefined,
    expertSlug: row.expert_slug ?? undefined,
    serviceSlug: row.service_slug ?? undefined,
    referralCode: row.referral_code ?? undefined,
    source: row.source ?? undefined,
    medium: row.medium ?? undefined,
    campaign: row.campaign ?? undefined,
    content: row.content ?? undefined,
    verified: Boolean(row.verified),
    amount: row.amount === null || row.amount === undefined ? undefined : Number(row.amount),
    idempotencyKey: row.idempotency_key ?? undefined,
  };
}

function rowToRule(row: RuleRow): ReferralRule {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    value: Number(row.value),
    condition: row.condition,
    active: Boolean(row.active),
    updatedAt: row.updated_at,
  };
}

async function ensureRules(): Promise<ReferralRule[]> {
  const rows = await dbAll<RuleRow>(
    "SELECT * FROM referral_rules ORDER BY sort_order ASC, id ASC"
  );
  if (rows.length > 0) return rows.map(rowToRule);
  for (const [index, rule] of DEFAULT_REFERRAL_RULES.entries()) {
    await dbRun(
      `INSERT INTO referral_rules (id, title, description, type, value, condition, active, updated_at, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`,
      rule.id,
      rule.title,
      rule.description,
      rule.type,
      rule.value,
      rule.condition,
      rule.active,
      rule.updatedAt,
      index
    );
  }
  return DEFAULT_REFERRAL_RULES.map((rule) => ({ ...rule }));
}

async function readEvents(limit?: number): Promise<StoredEvent[]> {
  const rows = await dbAll<EventRow>(
    "SELECT * FROM marketing_events ORDER BY occurred_at DESC, id DESC"
  );
  const ordered = rows.map(rowToEvent).reverse();
  if (!limit || ordered.length <= limit) return ordered;
  return ordered.slice(-limit);
}

export async function readStore(): Promise<MarketingStore> {
  const events = await readEvents();
  const rules = await ensureRules();
  const latestEvent = events.length > 0 ? events[events.length - 1].occurredAt : "";
  const latestRule = rules.reduce((max, rule) => (rule.updatedAt > max ? rule.updatedAt : max), "");
  return {
    events,
    rules,
    updatedAt: latestEvent > latestRule ? latestEvent : latestRule || nowIso(),
  };
}

export function makeEventId(): string {
  return randomUUID();
}

export type NewStoredEvent = Omit<StoredEvent, "id" | "occurredAt">;

export interface AppendResult {
  event: StoredEvent;
  duplicate: boolean;
}

export async function appendEvent(event: NewStoredEvent): Promise<StoredEvent> {
  return (await appendEventIdempotent(event)).event;
}

/** idempotencyKey aynıysa yeni olay yazmaz, mevcut olayı döner. */
export async function appendEventIdempotent(event: NewStoredEvent): Promise<AppendResult> {
  if (event.idempotencyKey) {
    const existing = await dbGet<EventRow>(
      "SELECT * FROM marketing_events WHERE idempotency_key = ?",
      event.idempotencyKey
    );
    if (existing) return { event: rowToEvent(existing), duplicate: true };
  }
  const id = makeEventId();
  let occurredAt = nowIso();
  try {
    const row = await dbGet<{ occurred_at: string }>(
      `INSERT INTO marketing_events
        (id, name, occurred_at, visitor_id, path, category, expert_slug, service_slug, referral_code, source, medium, campaign, content, verified, amount, idempotency_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING occurred_at`,
      id,
      event.name,
      occurredAt,
      event.visitorId ?? null,
      event.path ?? null,
      event.category ?? null,
      event.expertSlug ?? null,
      event.serviceSlug ?? null,
      event.referralCode ?? null,
      event.source ?? null,
      event.medium ?? null,
      event.campaign ?? null,
      event.content ?? null,
      Boolean(event.verified),
      event.amount ?? null,
      event.idempotencyKey ?? null
    );
    if (row?.occurred_at) occurredAt = row.occurred_at;
  } catch (error) {
    if (event.idempotencyKey) {
      const existing = await dbGet<EventRow>(
        "SELECT * FROM marketing_events WHERE idempotency_key = ?",
        event.idempotencyKey
      );
      if (existing) return { event: rowToEvent(existing), duplicate: true };
    }
    throw error;
  }
  await dbRun(
    `DELETE FROM marketing_events WHERE id NOT IN (
       SELECT id FROM marketing_events ORDER BY occurred_at DESC, id DESC LIMIT ?
     )`,
    MAX_EVENTS
  );
  return {
    event: { ...event, id, occurredAt, verified: Boolean(event.verified) },
    duplicate: false,
  };
}

export async function replaceRules(rules: ReferralRule[]): Promise<ReferralRule[]> {
  const now = nowIso();
  await dbRun("DELETE FROM referral_rules");
  for (const [index, rule] of rules.entries()) {
    await dbRun(
      `INSERT INTO referral_rules (id, title, description, type, value, condition, active, updated_at, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      rule.id,
      rule.title,
      rule.description,
      rule.type,
      rule.value,
      rule.condition,
      rule.active,
      rule.updatedAt || now,
      index
    );
  }
  return rules.map((rule) => ({ ...rule, updatedAt: rule.updatedAt || now }));
}
