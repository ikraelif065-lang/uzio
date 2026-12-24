import test from "node:test";
import assert from "node:assert/strict";

import {
  isServerOnlyEvent,
  validateClientEvent,
} from "../src/lib/marketing/events.ts";
import {
  ATTRIBUTION_TTL_DAYS,
  buildAttribution,
  buildCampaignUrl,
  buildReferralLink,
  hasAttribution,
  isAttributionFresh,
  makeReferralCode,
  parseUtmParams,
} from "../src/lib/marketing/utm.ts";
import {
  canTrackAnalytics,
  createConsent,
  defaultConsent,
  parseConsent,
  serializeConsent,
} from "../src/lib/marketing/consent.ts";
import { computeMetrics } from "../src/lib/marketing/metrics.ts";
import {
  computeReferralStats,
  describeRule,
  validateReferralRule,
} from "../src/lib/marketing/referral.ts";
import type { StoredEvent } from "../src/lib/marketing/types.ts";
import {
  WEBHOOK_TOLERANCE_SECONDS,
  computeSignature,
  mapWebhookEvent,
  parseSignatureHeader,
  verifyWebhookSignature,
} from "../src/lib/marketing/webhook.ts";

test("validateClientEvent: geçerli page_view kabul edilir ve fazla alanlar atılır", () => {
  const result = validateClientEvent({
    name: "page_view",
    visitorId: "abc12345-xyz",
    path: "/uzmanlar",
    email: "kisi@example.com",
    category: "yazilim",
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.event.name, "page_view");
    assert.equal(result.event.category, "yazilim");
    assert.equal("email" in result.event, false);
  }
});

test("validateClientEvent: sunucu doğrulamalı olaylar istemciden reddedilir", () => {
  for (const name of [
    "payment_succeeded",
    "booking_completed",
    "expert_signup",
    "customer_signup",
  ]) {
    const result = validateClientEvent({
      name,
      visitorId: "abc12345-xyz",
      path: "/",
    });
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.code, "server_only_event");
    assert.equal(isServerOnlyEvent(name), true);
  }
  assert.equal(isServerOnlyEvent("review_submitted"), true);
  assert.equal(isServerOnlyEvent("page_view"), false);
});

test("validateClientEvent: bilinmeyen olay, bozuk ziyaretçi ve yol reddedilir", () => {
  const unknown = validateClientEvent({
    name: "purchase",
    visitorId: "abc12345-xyz",
    path: "/",
  });
  assert.equal(unknown.ok, false);
  if (!unknown.ok) assert.equal(unknown.code, "unknown_event");

  const badVisitor = validateClientEvent({
    name: "page_view",
    visitorId: "kısa",
    path: "/",
  });
  assert.equal(badVisitor.ok, false);
  if (!badVisitor.ok) assert.equal(badVisitor.code, "invalid_visitor");

  const badPath = validateClientEvent({
    name: "page_view",
    visitorId: "abc12345-xyz",
    path: "https://evil.example/",
  });
  assert.equal(badPath.ok, false);
  if (!badPath.ok) assert.equal(badPath.code, "invalid_path");

  assert.equal(validateClientEvent(null).ok, false);
});

test("validateClientEvent: geçersiz slug alanları düşürülür", () => {
  const result = validateClientEvent({
    name: "service_view",
    visitorId: "abc12345-xyz",
    path: "/hizmet/x",
    category: "yazilim",
    expertSlug: "<script>",
    serviceSlug: "gecerli-slug",
    referralCode: "uzio-selin-aydin",
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.event.expertSlug, undefined);
    assert.equal(result.event.serviceSlug, "gecerli-slug");
    assert.equal(result.event.referralCode, "UZIO-SELIN-AYDIN");
  }
});

test("parseUtmParams: alanları temizler ve normalize eder", () => {
  const params = parseUtmParams(
    "?utm_source=Instagram&utm_medium=Social&utm_campaign=Yilbasi&utm_content=reels-1&utm_term=UZIO&ref=uzio-selin-aydin&fbclid=abc"
  );
  assert.deepEqual(params, {
    source: "instagram",
    medium: "social",
    campaign: "yilbasi",
    content: "reels-1",
    term: "uzio",
    ref: "UZIO-SELIN-AYDIN",
  });
  assert.equal(hasAttribution(params), true);
  assert.equal(hasAttribution(parseUtmParams("?foo=bar")), false);
});

test("parseUtmParams: aşırı uzun değerleri sınırlar", () => {
  const long = "a".repeat(500);
  const params = parseUtmParams(`?utm_source=${long}`);
  assert.equal(params.source.length, 100);
});

test("ilişkilendirme tazeliği 30 gün ile sınırlıdır", () => {
  const now = new Date("2026-12-31T12:00:00.000Z");
  const fresh = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
  const old = new Date(now.getTime() - (ATTRIBUTION_TTL_DAYS + 1) * 24 * 60 * 60 * 1000);
  assert.equal(isAttributionFresh(fresh.toISOString(), now), true);
  assert.equal(isAttributionFresh(old.toISOString(), now), false);
  assert.equal(isAttributionFresh("bozuk-tarih", now), false);
  assert.equal(isAttributionFresh(undefined, now), false);
});

test("buildAttribution landingPath ve zaman ekler", () => {
  const now = new Date("2026-12-23T10:00:00.000Z");
  const attr = buildAttribution(
    { source: "google", medium: "cpc", campaign: "marka", content: "", term: "", ref: "" },
    "/uzmanlar",
    now
  );
  assert.equal(attr.landingPath, "/uzmanlar");
  assert.equal(attr.capturedAt, now.toISOString());
});

test("referans kodu ve bağlantısı üretilir", () => {
  assert.equal(makeReferralCode("selin-aydin"), "UZIO-SELIN-AYDIN");
  assert.equal(
    buildReferralLink("selin-aydin"),
    "/uzman/selin-aydin?ref=UZIO-SELIN-AYDIN"
  );
});

test("buildCampaignUrl sadece dolu parametreleri ekler", () => {
  const url = buildCampaignUrl("https://uzio.com.tr", "/uzmanlar", {
    source: "instagram",
    medium: "social",
    campaign: "yilbasi 2027",
    content: "",
  });
  assert.equal(
    url,
    "https://uzio.com.tr/uzmanlar?utm_source=instagram&utm_medium=social&utm_campaign=yilbasi+2027"
  );
  assert.equal(
    buildCampaignUrl("", "uzmanlar", { source: "" }),
    "/uzmanlar"
  );
});

test("çerez izni: varsayılan olarak analitik kapalıdır", () => {
  const grant = createConsent("analytics");
  assert.equal(grant.analytics, true);
  assert.equal(grant.marketing, false);
  assert.equal(canTrackAnalytics(grant), true);

  const all = createConsent("all");
  assert.equal(all.marketing, false, "reklam takibi onayla bile bu sürümde açılmaz");

  const denied = defaultConsent();
  assert.equal(denied.analytics, false);
  assert.equal(canTrackAnalytics(denied), false);
  assert.equal(canTrackAnalytics(null), false);
});

test("çerez izni serileştirme ve ayrıştırma", () => {
  const state = createConsent("analytics");
  const parsed = parseConsent(serializeConsent(state));
  assert.ok(parsed);
  assert.equal(parsed.analytics, true);
  assert.equal(parsed.necessary, true);
  assert.equal(parseConsent("bozuk"), null);
  assert.equal(parseConsent(JSON.stringify({ version: 99, analytics: true })), null);
  assert.equal(parseConsent(null), null);
});

function event(partial: Partial<StoredEvent> & Pick<StoredEvent, "name">): StoredEvent {
  return {
    id: Math.random().toString(36).slice(2),
    occurredAt: "2026-12-23T10:00:00.000Z",
    ...partial,
  };
}

test("computeMetrics: ziyaretçi, huni, kategori ve kampanya metrikleri", () => {
  const events: StoredEvent[] = [
    event({ name: "page_view", visitorId: "v-aaaaaaaa", path: "/", source: "instagram", medium: "social", campaign: "yilbasi" }),
    event({ name: "page_view", visitorId: "v-aaaaaaaa", path: "/uzmanlar", source: "instagram", medium: "social", campaign: "yilbasi" }),
    event({ name: "page_view", visitorId: "v-bbbbbbbb", path: "/hizmet/x" }),
    event({ name: "service_view", visitorId: "v-bbbbbbbb", category: "yazilim", serviceSlug: "x", source: "google", medium: "cpc", campaign: "marka" }),
    event({ name: "service_view", visitorId: "v-cccccccc", category: "yazilim", serviceSlug: "y" }),
    event({ name: "booking_started", visitorId: "v-cccccccc", category: "yazilim", source: "google", medium: "cpc", campaign: "marka" }),
    event({ name: "payment_succeeded", visitorId: "v-cccccccc", category: "yazilim", amount: 900, verified: true }),
  ];
  const metrics = computeMetrics(events);

  assert.equal(metrics.totals.visitors, 3);
  assert.equal(metrics.totals.pageViews, 3);
  assert.equal(metrics.totals.serviceViews, 2);
  assert.equal(metrics.totals.bookingStarted, 1);
  assert.equal(metrics.totals.bookingSucceeded, 1);
  assert.equal(metrics.totals.bookingCompleted, 0);
  assert.equal(metrics.totals.expertSignups, 0);

  const yazilim = metrics.categories.find((c) => c.category === "yazilim");
  assert.ok(yazilim);
  assert.equal(yazilim.serviceViews, 2);
  assert.equal(yazilim.bookingStarted, 1);
  assert.equal(yazilim.payments, 1);
  assert.equal(yazilim.conversionRate, 0.5);

  const instagram = metrics.campaigns.find((c) => c.source === "instagram");
  assert.ok(instagram);
  assert.equal(instagram.visitors, 1);
  assert.equal(instagram.events, 2);

  const google = metrics.campaigns.find((c) => c.source === "google");
  assert.ok(google);
  assert.equal(google.bookingStarted, 1);
  assert.equal(google.payments, 0);

  assert.equal(metrics.campaigns.some((c) => c.source === "doğrudan"), false);
  assert.equal(metrics.daily.length, 1);
  assert.equal(metrics.daily[0].payments, 1);
});

test("computeMetrics: boş veri güvenli sıfır döner", () => {
  const metrics = computeMetrics([]);
  assert.equal(metrics.totals.visitors, 0);
  assert.deepEqual(metrics.categories, []);
  assert.deepEqual(metrics.campaigns, []);
  assert.deepEqual(metrics.daily, []);
});

test("computeReferralStats: referans ziyaret, kayıt ve tamamlanan rezervasyonu sayar", () => {
  const experts = [
    { slug: "selin-aydin", name: "Selin Aydın" },
    { slug: "emre-sahin", name: "Emre Şahin" },
  ];
  const events: StoredEvent[] = [
    event({ name: "page_view", visitorId: "v-1", referralCode: "UZIO-SELIN-AYDIN" }),
    event({ name: "page_view", visitorId: "v-2", referralCode: "uzio-selin-aydin" }),
    event({ name: "customer_signup", visitorId: "v-1", referralCode: "UZIO-SELIN-AYDIN" }),
    event({ name: "booking_completed", visitorId: "v-1", referralCode: "UZIO-SELIN-AYDIN" }),
    event({ name: "page_view", visitorId: "v-3", referralCode: "BILINMEYEN" }),
    event({ name: "page_view", visitorId: "v-4" }),
  ];
  const stats = computeReferralStats(events, experts);
  const selin = stats.find((s) => s.expertSlug === "selin-aydin");
  assert.ok(selin);
  assert.equal(selin.code, "UZIO-SELIN-AYDIN");
  assert.equal(selin.visits, 2);
  assert.equal(selin.signups, 1);
  assert.equal(selin.completedBookings, 1);
  const emre = stats.find((s) => s.expertSlug === "emre-sahin");
  assert.ok(emre);
  assert.equal(emre.visits, 0);
});

test("validateReferralRule: geçerli ve geçersiz kurallar", () => {
  const valid = {
    title: "Kayıt ödülü",
    description: "Kayıt olunca nakit ödül",
    type: "cash_reward",
    value: 150,
    condition: "signup",
    active: true,
  };
  assert.equal(validateReferralRule(valid).ok, true);

  assert.equal(
    validateReferralRule({ ...valid, title: "ab" }).ok,
    false
  );
  assert.equal(
    validateReferralRule({ ...valid, type: "commission_discount", value: 11 }).ok,
    false
  );
  assert.equal(validateReferralRule({ ...valid, value: 0 }).ok, false);
  assert.equal(validateReferralRule({ ...valid, condition: "x" }).ok, false);
  assert.equal(validateReferralRule(null).ok, false);
});

test("webhook imzası: geçerli imza kabul, bozuk ve eski imza reddedilir", () => {
  const secret = "test-secret";
  const now = 1_800_000_000;
  const body = JSON.stringify({ id: "evt_1", type: "payment.succeeded" });
  const signature = computeSignature(secret, now, body);
  const header = `t=${now},v1=${signature}`;

  assert.deepEqual(verifyWebhookSignature(secret, header, body, now), { ok: true });

  const tampered = `${body} `;
  assert.equal(verifyWebhookSignature(secret, header, tampered, now).code, "invalid_signature");

  const wrongSecret = verifyWebhookSignature("baska", header, body, now);
  assert.equal(wrongSecret.ok, false);
  assert.equal(wrongSecret.code, "invalid_signature");

  const expired = verifyWebhookSignature(
    secret,
    `t=${now - WEBHOOK_TOLERANCE_SECONDS - 1},v1=${computeSignature(secret, now - WEBHOOK_TOLERANCE_SECONDS - 1, body)}`,
    body,
    now
  );
  assert.equal(expired.code, "expired_signature");

  assert.equal(verifyWebhookSignature(secret, null, body, now).code, "missing_signature");
  assert.equal(verifyWebhookSignature(secret, "t=abc,v1=xyz", body, now).code, "missing_signature");
  assert.equal(parseSignatureHeader("v1=abc"), null);
});

test("webhook olay eşleme: bilinen türler ve kişisel veri alanları", () => {
  const mapped = mapWebhookEvent({
    id: "evt_1",
    type: "payment.succeeded",
    data: {
      visitorId: "v-12345678",
      category: "danismanlik",
      expertSlug: "selin-aydin",
      serviceSlug: "bireysel-terapi-seansi",
      referralCode: "uzio-selin-aydin",
      source: "instagram",
      medium: "social",
      campaign: "yilbasi",
      amount: 900,
      email: "kisi@example.com",
      name: "Kişi",
    },
  });
  assert.equal(mapped.ok, true);
  if (mapped.ok) {
    assert.equal(mapped.event.name, "payment_succeeded");
    assert.equal(mapped.event.idempotencyKey, "webhook:evt_1");
    assert.equal(mapped.event.data.referralCode, "UZIO-SELIN-AYDIN");
    assert.equal(mapped.event.data.amount, 900);
    assert.equal("email" in mapped.event.data, false);
    assert.equal("name" in mapped.event.data, false);
  }
});

test("webhook olay eşleme: bilinmeyen tür ve geçersiz gövdeler reddedilir", () => {
  assert.equal(mapWebhookEvent({ id: "x", type: "invoice.paid" }).ok, false);
  assert.equal(mapWebhookEvent({ type: "payment.succeeded" }).ok, false);
  assert.equal(mapWebhookEvent({ id: "x" }).ok, false);
  assert.equal(mapWebhookEvent(null).ok, false);
  const signup = mapWebhookEvent({ id: "s1", type: "customer.signup" });
  assert.equal(signup.ok, true);
  if (signup.ok) assert.equal(signup.event.name, "customer_signup");
});

test("T.C. kimlik numarası doğrulaması", async () => {
  const { isValidTcKimlik, formatTcInput } = await import("../src/lib/tc.ts");
  assert.equal(isValidTcKimlik("10000000146"), true);
  assert.equal(isValidTcKimlik("1000000014"), false);
  assert.equal(isValidTcKimlik("00000000146"), false);
  assert.equal(isValidTcKimlik("10000000147"), false);
  assert.equal(isValidTcKimlik("abcdefghijk"), false);
  assert.equal(isValidTcKimlik("1000000014a"), false);
  assert.equal(formatTcInput("1000 0000 146"), "10000000146");
  assert.equal(formatTcInput("10000000146999"), "10000000146");
});

test("describeRule ödül türünü okunur biçimde yazar", () => {
  assert.equal(
    describeRule({
      id: "a",
      title: "t",
      description: "",
      type: "commission_discount",
      value: 2,
      condition: "completed_booking",
      active: true,
      updatedAt: "2026-12-23T00:00:00.000Z",
    }),
    "%2 komisyon indirimi"
  );
});
