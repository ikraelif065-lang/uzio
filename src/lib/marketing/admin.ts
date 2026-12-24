import type {
  EventDefinition,
  MarketingMetrics,
  ReferralRule,
  ReferralStats,
  StoredEvent,
} from "@/lib/marketing/types";

export interface AdminOverview {
  ok: true;
  generatedAt: string;
  metrics: MarketingMetrics;
  events: StoredEvent[];
  totalEvents: number;
  rules: ReferralRule[];
  referrals: ReferralStats[];
  definitions: EventDefinition[];
  integrations: {
    storage: string;
    accounts: string;
    payments: string;
    bookings: string;
    databaseRls: string;
    adPlatforms: string;
    webhook: string;
  };
}

export interface AdminSession {
  ok: true;
  configured: boolean;
  authenticated: boolean;
}

export interface RulesResponse {
  ok: boolean;
  rules?: ReferralRule[];
  error?: string;
  errors?: string[];
  message?: string;
}
