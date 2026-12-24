import type { ReferralRule, ReferralStats, StoredEvent } from "./types.ts";
import { buildReferralLink, makeReferralCode } from "./utm.ts";

/* Saf yardımcılar; burada Next veya veritabanı bağımlılığı yok. */

export const DEFAULT_REFERRAL_RULES: ReferralRule[] = [
  {
    id: "rule-signup-credit",
    title: "Davet edilen uzman kaydolursa",
    description:
      "Referans bağlantısıyla uzman kaydı tamamlandığında davet eden uzmana 1 seanslık kredi tanımlanır.",
    type: "session_credit",
    value: 1,
    condition: "signup",
    active: true,
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "rule-completed-discount",
    title: "Tamamlanan rezervasyonda komisyon indirimi",
    description:
      "Referans üzerinden gelen ve tamamlanan her rezervasyonda davet eden uzmanın komisyonu 2 puan düşer.",
    type: "commission_discount",
    value: 2,
    condition: "completed_booking",
    active: true,
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
  {
    id: "rule-completed-cash",
    title: "Tamamlanan rezervasyonda nakit ödül",
    description:
      "Referans üzerinden tamamlanan her rezervasyon için davet eden uzmana 150 ₺ nakit ödül tanımlanır.",
    type: "cash_reward",
    value: 150,
    condition: "completed_booking",
    active: false,
    updatedAt: "2026-12-23T00:00:00.000Z",
  },
];

const RULE_TYPES = ["commission_discount", "cash_reward", "session_credit"] as const;
const RULE_CONDITIONS = ["signup", "completed_booking"] as const;

export interface RuleValidation {
  ok: boolean;
  errors: string[];
}

export function validateReferralRule(input: unknown): RuleValidation {
  const errors: string[] = [];
  if (!input || typeof input !== "object") {
    return { ok: false, errors: ["Kural verisi geçersiz."] };
  }
  const rule = input as Record<string, unknown>;
  if (typeof rule.title !== "string" || rule.title.trim().length < 3) {
    errors.push("Başlık en az 3 karakter olmalı.");
  } else if (rule.title.trim().length > 120) {
    errors.push("Başlık en fazla 120 karakter olabilir.");
  }
  if (
    typeof rule.description !== "string" ||
    rule.description.trim().length > 400
  ) {
    errors.push("Açıklama en fazla 400 karakter olabilir.");
  }
  if (!RULE_TYPES.includes(rule.type as (typeof RULE_TYPES)[number])) {
    errors.push("Geçersiz ödül türü.");
  }
  if (!RULE_CONDITIONS.includes(rule.condition as (typeof RULE_CONDITIONS)[number])) {
    errors.push("Geçersiz koşul.");
  }
  if (
    typeof rule.value !== "number" ||
    !Number.isFinite(rule.value) ||
    rule.value <= 0 ||
    rule.value > 100000
  ) {
    errors.push("Değer 0'dan büyük ve geçerli bir sayı olmalı.");
  } else if (rule.type === "commission_discount" && rule.value > 10) {
    errors.push("Komisyon indirimi en fazla 10 puan olabilir.");
  }
  if (typeof rule.active !== "boolean") {
    errors.push("Aktiflik bilgisi eksik.");
  }
  return { ok: errors.length === 0, errors };
}

export interface ReferralExpert {
  slug: string;
  name: string;
}

export function computeReferralStats(
  events: StoredEvent[],
  experts: ReferralExpert[],
  baseUrl: string = ""
): ReferralStats[] {
  const codeToSlug = new Map(
    experts.map((expert) => [makeReferralCode(expert.slug), expert.slug])
  );
  const statsBySlug = new Map<string, ReferralStats>();

  for (const expert of experts) {
    statsBySlug.set(expert.slug, {
      expertSlug: expert.slug,
      expertName: expert.name,
      code: makeReferralCode(expert.slug),
      link: buildReferralLink(expert.slug, baseUrl),
      visits: 0,
      signups: 0,
      completedBookings: 0,
    });
  }

  for (const event of events) {
    const code = (event.referralCode ?? "").toUpperCase();
    if (!code) continue;
    const slug = codeToSlug.get(code);
    if (!slug) continue;
    const stats = statsBySlug.get(slug);
    if (!stats) continue;

    if (event.name === "page_view") stats.visits += 1;
    else if (event.name === "expert_signup" || event.name === "customer_signup") {
      stats.signups += 1;
    } else if (event.name === "booking_completed") stats.completedBookings += 1;
  }

  return [...statsBySlug.values()].sort(
    (a, b) =>
      b.completedBookings - a.completedBookings ||
      b.signups - a.signups ||
      b.visits - a.visits
  );
}

export function describeRule(rule: ReferralRule): string {
  if (rule.type === "commission_discount") return `%${rule.value} komisyon indirimi`;
  if (rule.type === "cash_reward") return `${rule.value} ₺ nakit ödül`;
  return `${rule.value} seans kredi`;
}
