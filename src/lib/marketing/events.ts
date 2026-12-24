import {
  CLIENT_EVENT_NAMES,
  SERVER_ONLY_EVENT_NAMES,
  type Attribution,
  type ClientEventName,
  type EventDefinition,
  type EventName,
} from "./types.ts";

export const EVENT_DEFINITIONS: EventDefinition[] = [
  {
    name: "page_view",
    description: "Sayfa görüntülenmesi. İzin verildiğinde istemciden gönderilir.",
    origin: "client",
    conversion: false,
    status: "active",
    opens: "Çerez bandında analitik izni",
  },
  {
    name: "service_view",
    description: "Hizmet detay sayfasının görüntülenmesi.",
    origin: "client",
    conversion: false,
    status: "active",
    opens: "Çerez bandında analitik izni",
  },
  {
    name: "booking_started",
    description: "Randevu oluştur veya satın al butonuna tıklama.",
    origin: "client",
    conversion: true,
    status: "active",
    opens: "Çerez bandında analitik izni",
  },
  {
    name: "review_submitted",
    description: "Tamamlanmış randevu sonrası müşterinin yorum gönderimi.",
    origin: "server_verified",
    conversion: false,
    status: "active",
    opens: "Tamamlanmış randevu sonrası yorum formu",
  },
  {
    name: "expert_signup",
    description: "Uzman hesabı oluşturma.",
    origin: "server_verified",
    conversion: true,
    status: "awaiting_integration",
    opens: "Gerçek hesap altyapısı",
  },
  {
    name: "customer_signup",
    description: "Müşteri hesabı oluşturma.",
    origin: "server_verified",
    conversion: true,
    status: "awaiting_integration",
    opens: "Gerçek hesap altyapısı",
  },
  {
    name: "payment_succeeded",
    description: "Ödeme sağlayıcısı tarafından doğrulanmış başarılı ödeme.",
    origin: "server_verified",
    conversion: true,
    status: "awaiting_integration",
    opens: "Ödeme sağlayıcısı webhook doğrulaması",
  },
  {
    name: "booking_completed",
    description: "Tamamlandığı sunucu tarafından doğrulanmış rezervasyon.",
    origin: "server_verified",
    conversion: true,
    status: "awaiting_integration",
    opens: "Rezervasyon altyapısı",
  },
];

export const CLIENT_EVENT_SET: ReadonlySet<string> = new Set(CLIENT_EVENT_NAMES);
export const SERVER_ONLY_EVENT_SET: ReadonlySet<string> = new Set(
  SERVER_ONLY_EVENT_NAMES
);

export interface ClientEventPayload {
  name: ClientEventName;
  visitorId: string;
  path: string;
  category?: string;
  expertSlug?: string;
  serviceSlug?: string;
  referralCode?: string;
  attribution?: Partial<Attribution>;
}

export type ValidationResult =
  | { ok: true; event: ClientEventPayload }
  | { ok: false; code: string; message: string };

const SLUG_PATTERN = /^[a-z0-9-]{1,80}$/;
const VISITOR_PATTERN = /^[a-zA-Z0-9-]{8,64}$/;
const ATTRIBUTION_FIELDS: (keyof Attribution)[] = [
  "source",
  "medium",
  "campaign",
  "content",
  "term",
  "ref",
  "landingPath",
  "capturedAt",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  key: string,
  maxLength: number
): string | undefined {
  const value = record[key];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

/**
 * İstemciden gelen olayı doğrular.
 * Sunucu tarafından doğrulanması gereken olaylar (ödeme, rezervasyon, kayıt)
 * burada açıkça reddedilir; istemci bunları üretemez.
 */
export function validateClientEvent(raw: unknown): ValidationResult {
  if (!isRecord(raw)) {
    return { ok: false, code: "invalid_payload", message: "Geçersiz istek gövdesi." };
  }

  const name = raw.name;
  if (typeof name !== "string") {
    return { ok: false, code: "invalid_event", message: "Olay adı eksik." };
  }
  if (SERVER_ONLY_EVENT_SET.has(name)) {
    return {
      ok: false,
      code: "server_only_event",
      message: "Bu olay yalnızca sunucu tarafından doğrulanmış işlemlerden üretilebilir.",
    };
  }
  if (!CLIENT_EVENT_SET.has(name)) {
    return { ok: false, code: "unknown_event", message: "Bilinmeyen olay adı." };
  }

  const visitorId = readString(raw, "visitorId", 64);
  if (!visitorId || !VISITOR_PATTERN.test(visitorId)) {
    return { ok: false, code: "invalid_visitor", message: "Geçersiz ziyaretçi kimliği." };
  }

  const path = readString(raw, "path", 200);
  if (!path || !path.startsWith("/")) {
    return { ok: false, code: "invalid_path", message: "Geçersiz sayfa yolu." };
  }

  const event: ClientEventPayload = {
    name: name as ClientEventName,
    visitorId,
    path,
  };

  const category = readString(raw, "category", 40);
  if (category && SLUG_PATTERN.test(category)) event.category = category;

  const expertSlug = readString(raw, "expertSlug", 80);
  if (expertSlug && SLUG_PATTERN.test(expertSlug)) event.expertSlug = expertSlug;

  const serviceSlug = readString(raw, "serviceSlug", 80);
  if (serviceSlug && SLUG_PATTERN.test(serviceSlug)) event.serviceSlug = serviceSlug;

  const referralCode = readString(raw, "referralCode", 80);
  if (referralCode) event.referralCode = referralCode.toUpperCase();

  if (isRecord(raw.attribution)) {
    const attribution: Partial<Attribution> = {};
    for (const field of ATTRIBUTION_FIELDS) {
      const value = readString(raw.attribution, field, 200);
      if (value) attribution[field] = value;
    }
    if (Object.keys(attribution).length > 0) event.attribution = attribution;
  }

  return { ok: true, event };
}

export function isServerOnlyEvent(name: string): name is EventName {
  return SERVER_ONLY_EVENT_SET.has(name);
}
