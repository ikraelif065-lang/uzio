export const EVENT_NAMES = [
  "page_view",
  "expert_signup",
  "customer_signup",
  "service_view",
  "booking_started",
  "payment_succeeded",
  "booking_completed",
  "review_submitted",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

/** İstemciden kabul edilen, isteğe bağlı analitik kapsamındaki olaylar. */
export const CLIENT_EVENT_NAMES = [
  "page_view",
  "service_view",
  "booking_started",
] as const satisfies readonly EventName[];

/** Yalnızca sunucu tarafından doğrulanmış işlemlerden üretilebilecek olaylar. */
export const SERVER_ONLY_EVENT_NAMES = [
  "expert_signup",
  "customer_signup",
  "payment_succeeded",
  "booking_completed",
  "review_submitted",
] as const satisfies readonly EventName[];

export type ClientEventName = (typeof CLIENT_EVENT_NAMES)[number];
export type ServerOnlyEventName = (typeof SERVER_ONLY_EVENT_NAMES)[number];

export interface Attribution {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  ref: string;
  landingPath: string;
  capturedAt: string;
}

export interface StoredEvent {
  id: string;
  name: EventName;
  occurredAt: string;
  visitorId?: string;
  path?: string;
  category?: string;
  expertSlug?: string;
  serviceSlug?: string;
  referralCode?: string;
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  verified?: boolean;
  amount?: number;
  /** Webhook gibi dış kaynaklardan gelen olaylarda tekrarı önlemek için anahtar. */
  idempotencyKey?: string;
}

export type EventStatus = "active" | "awaiting_integration";

export interface EventDefinition {
  name: EventName;
  description: string;
  origin: "client" | "server_verified";
  conversion: boolean;
  status: EventStatus;
  opens: string;
}

export type ReferralRuleType =
  | "commission_discount"
  | "cash_reward"
  | "session_credit";

export interface ReferralRule {
  id: string;
  title: string;
  description: string;
  type: ReferralRuleType;
  value: number;
  condition: "signup" | "completed_booking";
  active: boolean;
  updatedAt: string;
}

export interface ReferralStats {
  expertSlug: string;
  expertName: string;
  code: string;
  link: string;
  visits: number;
  signups: number;
  completedBookings: number;
}

export interface CampaignStats {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  visitors: number;
  events: number;
  bookingStarted: number;
  payments: number;
}

export interface CategoryConversion {
  category: string;
  serviceViews: number;
  bookingStarted: number;
  payments: number;
  conversionRate: number;
}

export interface MarketingTotals {
  visitors: number;
  pageViews: number;
  expertSignups: number;
  customerSignups: number;
  serviceViews: number;
  bookingStarted: number;
  bookingSucceeded: number;
  bookingCompleted: number;
  reviewSubmitted: number;
}

export interface DailyPoint {
  date: string;
  visitors: number;
  pageViews: number;
  payments: number;
}

export interface MarketingMetrics {
  totals: MarketingTotals;
  categories: CategoryConversion[];
  campaigns: CampaignStats[];
  daily: DailyPoint[];
}
