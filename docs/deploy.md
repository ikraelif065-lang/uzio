# UZIO — Üretim dağıtımı (Vercel + yönetilen PostgreSQL)

Bu belge, uygulamayı Vercel üzerinde yönetilen bir PostgreSQL (Supabase veya Neon)
ile yayına almak için hazırlanan dosyaları ve adımları anlatır.

**Canlı durum:** https://uzio.vercel.app (Vercel, `ikraelif065-lang/uzio` deposundan).
Veritabanı: Supabase `rrfhauaduwtvchwiocvy` — `db/postgres/schema.sql` + `rls.sql`
uygulandı. Veri katmanı `DATABASE_URL` tanımlıysa PostgreSQL'e, değilse yerel
SQLite'a bağlanır. Ödeme kapalı (`PAYMENT_PROVIDER=none`); test modu üretimde kapalıdır.

## 1. Hazır dosyalar

| Dosya | Amaç |
| --- | --- |
| `db/postgres/schema.sql` | Yerel SQLite şemasının Postgres karşılığı (tüm tablolar, kısıtlar, indeksler) |
| `db/postgres/rls.sql` | Tablo bazlı RLS politikaları (Supabase `auth.uid()` uyumlu) |
| `.env.example` | Gerekli tüm ortam değişkenleri |
| `vercel.json` | Vercel yapılandırması (Next.js çerçevesi, bölge) |

Dosya yüklemeleri (uzman belgeleri ve profil fotoğrafları) artık sunucu dosya
sistemine değil veritabanına (BLOB/bytea) yazılır; bu sayede sunucusuz (serverless)
ortamda da çalışır.

## 2. Supabase projesi oluşturma

1. https://supabase.com üzerinden yeni bir proje açın (bölge: `eu-central-1` önerilir).
2. **SQL Editor** içinde sırasıyla çalıştırın:
   - `db/postgres/schema.sql`
   - `db/postgres/rls.sql`
3. **Project Settings → API** bölümünden şu değerleri alın:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (yalnızca sunucu; asla `NEXT_PUBLIC_` yapmayın)
   - `Connection string` (URI) → `DATABASE_URL`

### RLS özeti

- Varsayılan: erişim yok. Uygulama sunucusu `service_role` ile bağlanır ve RLS'i atlar.
- Doğrudan istemci erişimi (anon/authenticated):
  - Yalnızca **doğrulanmış** uzmanların profili ve fotoğrafı herkese açık.
  - Hizmetler ve haftalık müsaitlik herkese açık okunur; yazma yalnızca uzmanın kendisine.
  - Randevu/paket/ödeme/favori/bildirim: yalnızca kaydın sahibi.
  - Belgeler ve içerikleri (`document_blobs`): istemciye tamamen kapalı; admin indirmesi sunucudan yapılır.
  - `marketing_events`: istemci yalnızca `verified = false` ve izinli 3 olayı ekleyebilir; okuyamaz.
  - `referral_rules`: herkese açık okunur, istemciden yazılamaz.
- `experts.verified` alanını `true` yapmak RLS ile istemciye kapalıdır; yalnızca sunucu (admin doğrulama uç noktası) değiştirebilir.

## 3. Uygulama veri katmanı hakkında önemli not

Yerel geliştirmede veri erişimi `src/lib/db.server.ts` içindeki **senkron SQLite**
(`node:sqlite`) sarmalayıcısıyla yapılır. Postgres'e geçiş için bu katmanın
asenkron bir istemciyle (`pg` veya `@supabase/supabase-js`) değiştirilmesi gerekir.
Sunucu tarafındaki tüm sorgular `dbAll / dbGet / dbRun` ve
`src/lib/{experts,services,booking,photos,auth}.server.ts` yardımcılarında
toplanmıştır; çağrılan yerlerde `await` eklenmesi yeterlidir.

Pazarlama deposu (`src/lib/marketing/store.server.ts`) şu an `.data/marketing.json`
dosyasını kullanır; Vercel'de dosya sistemi kalıcı değildir. Üretimde
`marketing_events` ve `referral_rules` tablolarına taşınmalıdır (şema hazırdır).

Vercel'de yerel SQLite kalıcı olmadığı için bu iki adım tamamlanmadan üretim
dağıtımı önerilmez.

## 4. Vercel dağıtımı

1. Projeyi bir Git deposuna (GitHub) aktarın.
2. Vercel → **Add New → Project** → depoyu seçin (çerçeve otomatik Next.js).
3. **Environment Variables** bölümüne `.env.example` içindeki değerleri girin:
   - `NEXT_PUBLIC_SITE_URL=https://<alan-adiniz>`
   - `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (güçlü rastgele değerler)
   - `UZIO_WEBHOOK_SECRET` (güçlü rastgele değer)
   - `PAYMENT_PROVIDER` → **boş bırakın** (ödeme bağlı değil; test ödemesi üretimde kapalı olsun)
   - Supabase değişkenleri
4. Deploy edin. Yayın sonrası kontrol listesi:
   - `/` , `/uzmanlar`, `/giris`, `/kayit`, `/admin/pazarlama` açılıyor.
   - `UZIO_SEED_DEMO` üretimde kapalıdır; demo hesaplar oluşmaz.
   - `https://<alan>/api/auth/session` → `{ ok: true, user: null }`.

### Supabase alternatifi: Neon

Neon kullanıyorsanız `schema.sql` ve `rls.sql` aynen çalışır; ancak `auth.uid()`
fonksiyonu Neon'da bulunmadığından RLS politikalarındaki `auth.uid()` yerine
kendi oturum değişkeninizi (`current_setting('app.user_id')::uuid`) kullanmanız
gerekir. Yalnızca sunucu (service role / güvenli bağlantı) ile erişilecekse RLS
politikalarını uygulamadan önce gözden geçirin.
