export interface UtmParams {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  ref: string;
}

export interface RawAttribution extends UtmParams {
  landingPath: string;
  capturedAt: string;
}

const MAX_LENGTH = 100;

function clean(value: string | null | undefined, lowercase = false): string {
  if (!value) return "";
  const trimmed = value.trim().replace(/\s+/g, " ");
  const safe = trimmed.slice(0, MAX_LENGTH);
  return lowercase ? safe.toLowerCase() : safe;
}

export function parseUtmParams(input: string | URLSearchParams): UtmParams {
  const params =
    typeof input === "string"
      ? new URLSearchParams(input.startsWith("?") ? input.slice(1) : input)
      : input;

  return {
    source: clean(params.get("utm_source"), true),
    medium: clean(params.get("utm_medium"), true),
    campaign: clean(params.get("utm_campaign"), true),
    content: clean(params.get("utm_content")),
    term: clean(params.get("utm_term"), true),
    ref: clean(params.get("ref")).toUpperCase(),
  };
}

export function hasAttribution(params: UtmParams): boolean {
  return Boolean(
    params.source ||
      params.medium ||
      params.campaign ||
      params.content ||
      params.term ||
      params.ref
  );
}

export function buildAttribution(
  params: UtmParams,
  landingPath: string,
  now: Date = new Date()
): RawAttribution {
  return {
    ...params,
    landingPath: clean(landingPath, false).slice(0, 200),
    capturedAt: now.toISOString(),
  };
}

/** İlişkilendirme penceresi: 30 gün. */
export const ATTRIBUTION_TTL_DAYS = 30;

export function isAttributionFresh(
  capturedAt: string | undefined,
  now: Date = new Date(),
  ttlDays: number = ATTRIBUTION_TTL_DAYS
): boolean {
  if (!capturedAt) return false;
  const time = new Date(capturedAt).getTime();
  if (Number.isNaN(time)) return false;
  const diff = now.getTime() - time;
  return diff >= 0 && diff <= ttlDays * 24 * 60 * 60 * 1000;
}

export function makeReferralCode(expertSlug: string): string {
  const normalized = expertSlug
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `UZIO-${normalized}`;
}

export function buildReferralLink(
  expertSlug: string,
  baseUrl: string = ""
): string {
  return `${baseUrl}/uzman/${expertSlug}?ref=${encodeURIComponent(
    makeReferralCode(expertSlug)
  )}`;
}

export function buildCampaignUrl(
  baseUrl: string,
  path: string,
  params: Partial<UtmParams>
): string {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  const query = new URLSearchParams();
  const entries: [string, string][] = [
    ["utm_source", params.source ?? ""],
    ["utm_medium", params.medium ?? ""],
    ["utm_campaign", params.campaign ?? ""],
    ["utm_content", params.content ?? ""],
    ["utm_term", params.term ?? ""],
  ];
  for (const [key, value] of entries) {
    if (value.trim()) query.set(key, value.trim());
  }
  const qs = query.toString();
  return `${baseUrl.replace(/\/+$/, "")}${safePath}${qs ? `?${qs}` : ""}`;
}
