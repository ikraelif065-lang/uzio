import type {
  CampaignStats,
  CategoryConversion,
  DailyPoint,
  MarketingMetrics,
  MarketingTotals,
  StoredEvent,
} from "./types.ts";

const UNKNOWN_CATEGORY = "Diğer";
const DIRECT_SOURCE = "doğrudan";
const DIRECT_MEDIUM = "-";

function toDay(iso: string): string {
  return iso.slice(0, 10);
}

export function computeMetrics(events: StoredEvent[]): MarketingMetrics {
  const visitors = new Set<string>();
  const categoryMap = new Map<
    string,
    { serviceViews: number; bookingStarted: number; payments: number }
  >();
  const campaignMap = new Map<string, CampaignStats & { visitorSet: Set<string> }>();
  const dailyMap = new Map<string, DailyPoint & { visitorSet: Set<string> }>();

  const totals: MarketingTotals = {
    visitors: 0,
    pageViews: 0,
    expertSignups: 0,
    customerSignups: 0,
    serviceViews: 0,
    bookingStarted: 0,
    bookingSucceeded: 0,
    bookingCompleted: 0,
    reviewSubmitted: 0,
  };

  for (const event of events) {
    const day = toDay(event.occurredAt);
    const daily = dailyMap.get(day) ?? {
      date: day,
      visitors: 0,
      pageViews: 0,
      payments: 0,
      visitorSet: new Set<string>(),
    };
    const category = event.category || UNKNOWN_CATEGORY;
    const cat = categoryMap.get(category) ?? {
      serviceViews: 0,
      bookingStarted: 0,
      payments: 0,
    };

    if (event.visitorId) {
      visitors.add(event.visitorId);
      daily.visitorSet.add(event.visitorId);
    }

    const source = event.source || DIRECT_SOURCE;
    const medium = event.medium || DIRECT_MEDIUM;
    const campaign = event.campaign || "";
    const content = event.content || "";
    const campaignKey =
      campaign || source !== DIRECT_SOURCE || medium !== DIRECT_MEDIUM
        ? `${source}|${medium}|${campaign}|${content}`
        : "";
    const campaignEntry = campaignKey
      ? campaignMap.get(campaignKey) ?? {
          source,
          medium,
          campaign,
          content,
          visitors: 0,
          events: 0,
          bookingStarted: 0,
          payments: 0,
          visitorSet: new Set<string>(),
        }
      : null;

    if (campaignEntry) {
      campaignEntry.events += 1;
      if (event.visitorId) campaignEntry.visitorSet.add(event.visitorId);
    }

    switch (event.name) {
      case "page_view":
        totals.pageViews += 1;
        daily.pageViews += 1;
        break;
      case "expert_signup":
        totals.expertSignups += 1;
        break;
      case "customer_signup":
        totals.customerSignups += 1;
        break;
      case "service_view":
        totals.serviceViews += 1;
        cat.serviceViews += 1;
        break;
      case "booking_started":
        totals.bookingStarted += 1;
        cat.bookingStarted += 1;
        if (campaignEntry) campaignEntry.bookingStarted += 1;
        break;
      case "payment_succeeded":
        totals.bookingSucceeded += 1;
        cat.payments += 1;
        daily.payments += 1;
        if (campaignEntry) campaignEntry.payments += 1;
        break;
      case "booking_completed":
        totals.bookingCompleted += 1;
        break;
      case "review_submitted":
        totals.reviewSubmitted += 1;
        break;
    }

    categoryMap.set(category, cat);
    if (campaignEntry) campaignMap.set(campaignKey, campaignEntry);
    dailyMap.set(day, daily);
  }

  totals.visitors = visitors.size;

  const categories: CategoryConversion[] = [...categoryMap.entries()]
    .map(([category, value]) => ({
      category,
      ...value,
      conversionRate:
        value.serviceViews > 0 ? value.payments / value.serviceViews : 0,
    }))
    .sort((a, b) => b.serviceViews - a.serviceViews);

  const campaigns: CampaignStats[] = [...campaignMap.values()]
    .map((entry) => ({
      source: entry.source,
      medium: entry.medium,
      campaign: entry.campaign,
      content: entry.content,
      visitors: entry.visitorSet.size,
      events: entry.events,
      bookingStarted: entry.bookingStarted,
      payments: entry.payments,
    }))
    .sort((a, b) => b.events - a.events);

  const daily: DailyPoint[] = [...dailyMap.values()]
    .map((entry) => ({
      date: entry.date,
      visitors: entry.visitorSet.size,
      pageViews: entry.pageViews,
      payments: entry.payments,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  return { totals, categories, campaigns, daily };
}
