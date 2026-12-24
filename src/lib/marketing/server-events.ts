import { appendEvent } from "@/lib/marketing/store.server";
import type { ServerOnlyEventName, StoredEvent } from "@/lib/marketing/types";

/**
 * Sunucu tarafından doğrulanmış işlemlerden olay üretmek için TEK giriş noktası.
 * - payment_succeeded yalnızca ödeme sağlayıcısının imzalı webhook doğrulaması
 *   sonrasında çağrılmalıdır.
 * - booking_completed yalnızca rezervasyon servisinin durum doğrulaması sonrasında.
 * - expert_signup / customer_signup yalnızca hesap servisi kaydı doğruladığında.
 *
 * Bu sürümde ödeme, rezervasyon ve hesap sağlayıcıları bağlı olmadığı için bu
 * fonksiyon hiçbir yerde çağrılmaz; olaylar admin panelinde "entegrasyon
 * bekliyor" olarak işaretlenir. İstemci API'si bu olay adlarını reddeder.
 */
export async function recordVerifiedServerEvent(
  name: ServerOnlyEventName,
  payload: {
    visitorId?: string;
    category?: string;
    expertSlug?: string;
    serviceSlug?: string;
    referralCode?: string;
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    amount?: number;
  }
): Promise<StoredEvent> {
  return appendEvent({
    name,
    ...payload,
    verified: true,
  });
}
