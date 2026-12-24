# UZIO — Pazarlama ve Büyüme Planı

## Mevcut mimari (özet)

- Next.js 16 App Router (`cacheComponents` + `partialPrefetching`), React 19, TS, Tailwind v4, lucide-react.
- Veritabanı yok. Uzman/hizmet/panel verileri `src/lib/data/*` içinde mock. Paneller istemci prototipi.
- Hesap, ödeme, rezervasyon altyapısı yok; formlar doğrulama yapıp "henüz aktif değil" uyarısı gösteriyor.
- Admin paneli yok.

## Prensip

- Var olan sayfaları ve çalışan davranışları bozmamak.
- Gerçekten çalışan kısımlar: çerez izni, UTM/ref yakalama, istemci olay toplama, sunucu doğrulamalı olay sözleşmesi, dosya tabanlı yerel depo, admin görüntüleme/kural yönetimi, testler.
- Bağlı olmayan kısımlar: gerçek hesap, ödeme, rezervasyon doğrulaması, veritabanı/RLS ve ödül ödemesi. Bunlar arayüzde "entegrasyon bekliyor" olarak işaretlenir; ödeme/rezervasyon olayları istemciden kabul edilmez.

## Uygulama adımları

1. **Analitik çekirdeği** (`src/lib/marketing/`): olay sözlüğü, UTM ayrıştırma, çerez izni, metrik ve referans hesaplama (saf fonksiyonlar).
2. **Sunucu katmanı**: `.data/marketing.json` yerel deposu, admin oturumu (HMAC httpOnly çerez), `/api/marketing/events`, `/api/admin/marketing/*`, `/api/admin/auth/*`.
3. **İstemci izleme**: çerez bandı, izinli sayfa/hizmet/rezervasyon olayları, UTM + referans yakalama.
4. **Referans sistemi**: her uzman için `UZIO-<SLUG>` kodu ve paylaşılabilir profil bağlantısı, profilde paylaşım kartı.
5. **Admin paneli** (`/admin/pazarlama`): giriş, genel bakış, kampanyalar + UTM bağlantı üretici, referanslar + kural yönetimi, etkinlik sözlüğü + entegrasyon durumu.
6. **KVKK sayfası** (`/kvkk`) ve footer çerez tercihleri bağlantısı.
7. **Testler** (`node --test`): doğrulama, UTM, izin, metrik, referans hesapları.
8. Lint, tsc, build, rotaların ve API'lerin doğrulanması.

## Veri minimizasyonu

- Ziyaretçi kimliği rastgele ve anonim; e-posta, ad, telefon, IP kaydedilmez.
- İsteğe bağlı analitik çerezler yalnızca kullanıcı "Analitiği kabul et" dedikten sonra yazılır.
- Admin oturumu httpOnly + sameSite + HMAC imzalı; admin verileri oturum olmadan API'den okunamaz.
