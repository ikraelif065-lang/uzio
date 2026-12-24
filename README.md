This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## UZIO — Hesaplar, randevu ve veritabanı (yerel)

- **Veritabanı:** `node:sqlite` tabanlı yerel SQLite (`.data/uzio.db`, git dışı). Şema: `src/lib/db.server.ts`.
- **Hesaplar:** `/kayit` ve `/giris` gerçek API'leri çağırır (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/session`). Şifreler scrypt ile hash'lenir, oturum httpOnly çerezdedir.
- **Demo hesaplar (yalnızca geliştirme):**
  - Müşteri: `musteri@uzio.test` / `UzioDemo123!`
  - Uzman: `uzman@uzio.test` / `UzioDemo123!`
- **Uzman kaydı:** T.C. kimlik no (algoritma doğrulaması), eğitim kurumu ve PDF/JPG/PNG/WEBP belge (en fazla 5 MB, `.data/uploads/`) ister. Yeni uzman "Doğrulama bekliyor" durumundadır; admin `/admin/pazarlama` → **Uzman doğrulama** sekmesinden belgeyi indirip onaylayabilir/reddedebilir.
- **Randevu:** `GET /api/availability?expert=<slug>` gerçek müsaitliği (dolu saatler kapalı) döner. `POST /api/appointments` (giriş gerekli) randevuyu `pending_payment` olarak oluşturur.
- **Ödeme (test modu):** `PAYMENT_PROVIDER=test` iken `POST /api/payments/checkout` + `POST /api/payments/test/complete` geliştirme testi olarak ödemeyi sunucuda doğrular; arayüzde "Test ödemesi" olarak etiketlenir, gerçek para alınmaz. Sağlayıcı `test` değilse uçlar 503 döner ve satın alma yapılamaz. Gerçek ödeme sağlayıcısı bağlı değildir.
- **Uzman paneli:** Randevuyu "tamamlandı" işaretleme (`POST /api/expert/appointments/[id]/complete`), profil güncelleme, gerçek randevu/kazanç dökümü.
- **Hizmet yönetimi:** Uzmanlar panelden hizmet oluşturur, düzenler, siler (`POST /api/expert/services`, `PATCH/DELETE /api/expert/services/[id]`). Her hizmet için tek seans + 4'lü + 8'li paketler otomatik üretilir; hizmet sayfası `/hizmet/[slug]` anında açılır.
- **Takvim yönetimi:** Uzman panelindeki Takvimim sekmesinden haftalık çalışma saatleri seçilir (`PUT /api/expert/availability`); müşteri müsaitliği bu saatlere göre hesaplanır, dolu saatler otomatik kapanır.
- **Keşfet ve kategoriler:** Doğrulanmış yeni uzmanlar ve hizmetleri `/uzmanlar` (arama, kategori, fiyat, puan filtreleri) ve `/kategoriler` sayfalarına anlık yansır; `sitemap.xml` içine eklenir. Profil puanı gerçek yorumlardan hesaplanır. Doğrulanmamış uzmanlar keşfette görünmez.
- **Profil fotoğrafı:** Uzman panelindeki Profilim sekmesinden fotoğraf yüklenir/kaldırılır (`POST/DELETE /api/expert/photo`, JPG/PNG/WEBP, en fazla 2 MB, içerik türü dosya imzasından doğrulanır). Fotoğraf veritabanında saklanır ve `/api/experts/[slug]/photo` üzerinden sunulur; kart, profil ve hizmet sayfalarında görünür. Fotoğrafı olmayan uzmanlar baş harf avatarıyla görünür.
- **Belge depolama:** Uzman başvuru belgeleri artık sunucu dosya sistemine değil veritabanına (BLOB) yazılır; admin `/api/admin/documents/[id]` ile güvenli biçimde indirir.
- **Üretim (Vercel + PostgreSQL):** `db/postgres/schema.sql` ve `db/postgres/rls.sql` (Supabase uyumlu) şema ve RLS politikaları, `.env.example`, `vercel.json` ve adım adım `docs/deploy.md` hazırdır. Veri katmanı yerel SQLite ile çalışır; yönetilen Postgres'e geçiş için `docs/deploy.md` içindeki notlara bakın. Bulut hesabı/anahtarı gerektirdiği için canlı dağıtım yapılmadı.
- **Yorum:** Müşteri tamamlanan randevuyu puanlayıp yorumlayabilir (`POST /api/reviews`, randevu başına tek yorum); yorumlar uzman profilinde listelenir.
- **Favoriler, bildirimler, profil:** gerçek API'lerle çalışır (`/api/favorites`, `/api/notifications/read`, `/api/me/profile`, `/api/me/panel`).
- **Sunucu doğrulamalı olaylar:** `payment_succeeded`, `booking_completed`, `review_submitted` artık yukarıdaki doğrulanmış sunucu akışlarından üretilir; istemci API'si bu adları reddeder.
- **Duman testi:** dev sunucusu açıkken `npm run smoke` (93 uçtan uca kontrol).

### Hâlâ eksik olanlar (üretim öncesi)

- Üretim veritabanı + kullanıcı bazlı RLS: şema ve politikalar hazır (`db/postgres/*.sql`), ancak veri katmanı hâlâ yerel SQLite; Postgres istemcisine geçiş `docs/deploy.md`'de anlatıldı.
- Gerçek ödeme sağlayıcısı (Stripe/iyzico/PayTR vb.) ve gerçek payout; test modu kapatılmalı (kullanıcı talebiyle kapsam dışı).
- Canlı Vercel dağıtımı: `vercel.json`, `.env.example` ve `docs/deploy.md` hazır; hesap/anahtar gerektirdiği için bu ortamda yapılmadı.
- Dosya depolama için şifreli nesne depolaması ve erişim logları (şu an belge/fotoğraf veritabanında).

## UZIO — Pazarlama ve Büyüme

- **Yönetim paneli:** `/admin/pazarlama` (giriş için `.env.local` içinde `ADMIN_PASSWORD` gerekir).
- **Analitik olayları:** `POST /api/marketing/events` — yalnızca izin verilen istemci olayları (`page_view`, `service_view`, `booking_started`, `review_submitted`). Ödeme, rezervasyon ve kayıt olayları istemciden reddedilir; sunucu doğrulamalı işlemlerden üretilmelidir (`src/lib/marketing/server-events.ts`).
- **Çerez izni:** ilk ziyarette alt bantta çıkar; analitik kabul edilmeden hiçbir izleme verisi yazılmaz/gönderilmez. Tercihler footer'daki “Çerez tercihleri” ile değiştirilebilir. Ayrıntılar: `/kvkk`.
- **Sunucu doğrulamalı webhook:** `POST /api/webhooks/provider` — `x-uzio-signature: t=<unix>,v1=<hmac-sha256-hex>` (imza = `HMAC_SHA256(UZIO_WEBHOOK_SECRET, "<t>.<rawBody>")`, 5 dk tolerans). `payment.succeeded`, `booking.completed`, `expert.signup`, `customer.signup` türlerini `verified: true` ve idempotency anahtarıyla kaydeder. Sağlayıcı bağlı değildir; sır yoksa 503, imza geçersizse 401.
- **Referans sistemi:** her uzman için `UZIO-<SLUG>` kodu ve `/uzman/<slug>?ref=UZIO-<SLUG>` bağlantısı; uzman profilinde paylaşım kartı.
- **Depolama:** geliştirme için `.data/marketing.json` (git dışı). Üretimde veritabanı + RLS, gerçek admin kimlik doğrulaması, ödeme/rezervasyon sağlayıcı entegrasyonları gereklidir.
- **Ödeme (PayTR iFrame):** `PAYMENT_PROVIDER=paytr` iken `/api/payments/checkout` PayTR iFrame token üretir, arayüz ödeme formunu iframe'de açar. Sonuç, PayTR'nin imzalı bildirimiyle `POST /api/payments/paytr/callback` adresine gelir (hash doğrulanır, ödeme yalnızca ilk bildirimde onaylanır, yanıt düz metin `OK`). Gerekli ortam değişkenleri: `PAYTR_MERCHANT_ID`, `PAYTR_MERCHANT_KEY`, `PAYTR_MERCHANT_SALT`, `PAYTR_TEST_MODE`, `PAYTR_CURRENCY`. PayTR panelindeki Bildirim URL: `https://<siteniz>/api/payments/paytr/callback`. Gelişmiş model (pazaryeri / alt üye işyeri split payment) PayTR onayı sonrası ayrıca eklenmelidir.
- **Testler:** `npm test` (`node --test tests`).
- Plan ve entegrasyon notları: `docs/pazarlama-plani.md`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
