-- UZIO — Row Level Security politikaları (Supabase uyumlu)
-- Uygulama sunucusu service_role anahtarıyla bağlanır ve RLS'i atlar;
-- bu politikalar doğrudan anon/authenticated istemci erişimini sınırlar.
-- Varsayılan ilke: erişim yok; yalnızca aşağıda açıkça izin verilenler geçerli.

alter table public.users enable row level security;
alter table public.sessions enable row level security;
alter table public.experts enable row level security;
alter table public.expert_documents enable row level security;
alter table public.document_blobs enable row level security;
alter table public.expert_photos enable row level security;
alter table public.services enable row level security;
alter table public.availabilities enable row level security;
alter table public.appointments enable row level security;
alter table public.purchases enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;
alter table public.marketing_events enable row level security;
alter table public.referral_rules enable row level security;

-- ---------------------------------------------------------------- users
create policy "users_select_own" on public.users
  for select to authenticated using (id = auth.uid());

create policy "users_update_own" on public.users
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Kayıt işlemi yalnızca sunucu tarafından (service_role) yapılır.
revoke insert, delete on public.users from anon, authenticated;

-- ---------------------------------------------------------------- sessions
-- Oturum tablosuna istemci erişimi yok; yalnızca service_role.
revoke all on public.sessions from anon, authenticated;

-- ---------------------------------------------------------------- experts
create policy "experts_public_read_verified" on public.experts
  for select to anon, authenticated using (verified = true);

create policy "experts_owner_read" on public.experts
  for select to authenticated using (user_id = auth.uid());

create policy "experts_owner_update" on public.experts
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "experts_owner_insert" on public.experts
  for insert to authenticated with check (user_id = auth.uid());

-- Doğrulama/false→true geçişi istemciye kapalı: yalnızca service_role.
revoke insert, update, delete on public.experts from anon;
create policy "experts_no_anon_write" on public.experts
  for all to anon using (false) with check (false);

-- ---------------------------------------------------------------- belgeler
-- Uzman yalnızca kendi başvuru belgesinin kaydını görebilir; indirmeler sunucu üzerinden, admin oturumuyla yapılır.
create policy "expert_documents_owner_read" on public.expert_documents
  for select to authenticated using (
    exists (select 1 from public.experts e where e.id = expert_id and e.user_id = auth.uid())
  );

-- Belge içerikleri (blob) hiçbir istemciye doğrudan açık değil.
revoke all on public.document_blobs from anon, authenticated;

-- Fotoğraflar: yalnızca doğrulanmış uzmanların fotoğrafı herkese açık; yazma kendi uzman kaydına açık.
create policy "expert_photos_public_read_verified" on public.expert_photos
  for select to anon, authenticated using (
    exists (select 1 from public.experts e where e.id = expert_id and e.verified = true)
  );

create policy "expert_photos_owner_all" on public.expert_photos
  for all to authenticated using (
    exists (select 1 from public.experts e where e.id = expert_id and e.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.experts e where e.id = expert_id and e.user_id = auth.uid())
  );

-- ---------------------------------------------------------------- hizmetler
create policy "services_public_read" on public.services
  for select to anon, authenticated using (true);

create policy "services_owner_write" on public.services
  for all to authenticated using (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  );

create policy "services_no_anon_write" on public.services
  for all to anon using (false) with check (false);

create policy "availabilities_public_read" on public.availabilities
  for select to anon, authenticated using (true);

create policy "availabilities_owner_write" on public.availabilities
  for all to authenticated using (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  );

create policy "availabilities_no_anon_write" on public.availabilities
  for all to anon using (false) with check (false);

-- ---------------------------------------------------------------- rezervasyonlar
create policy "appointments_customer_read" on public.appointments
  for select to authenticated using (customer_id = auth.uid());

create policy "appointments_expert_read" on public.appointments
  for select to authenticated using (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  );

create policy "appointments_customer_insert" on public.appointments
  for insert to authenticated with check (customer_id = auth.uid() and status = 'pending_payment');

create policy "appointments_customer_cancel" on public.appointments
  for update to authenticated using (customer_id = auth.uid() and status in ('pending_payment','confirmed'))
  with check (customer_id = auth.uid() and status in ('pending_payment','cancelled'));

create policy "appointments_expert_update" on public.appointments
  for update to authenticated using (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.experts e where e.slug = expert_slug and e.user_id = auth.uid())
  );

create policy "appointments_no_anon" on public.appointments
  for all to anon using (false) with check (false);

-- ---------------------------------------------------------------- paketler
create policy "purchases_customer_read" on public.purchases
  for select to authenticated using (customer_id = auth.uid());

create policy "purchases_customer_insert" on public.purchases
  for insert to authenticated with check (customer_id = auth.uid() and status = 'pending_payment');

create policy "purchases_no_anon" on public.purchases
  for all to anon using (false) with check (false);

-- ---------------------------------------------------------------- ödemeler
create policy "payments_customer_read" on public.payments
  for select to authenticated using (user_id = auth.uid());

create policy "payments_no_anon" on public.payments
  for all to anon using (false) with check (false);
-- Ödeme/status güncellemeleri yalnızca sunucu (service_role / sağlayıcı webhook).

-- ---------------------------------------------------------------- yorumlar
create policy "reviews_public_read" on public.reviews
  for select to anon, authenticated using (true);

create policy "reviews_customer_insert" on public.reviews
  for insert to authenticated with check (
    customer_id = auth.uid()
    and exists (
      select 1 from public.appointments a
      where a.id = appointment_id and a.customer_id = auth.uid() and a.status = 'completed'
    )
  );

create policy "reviews_no_anon_write" on public.reviews
  for all to anon using (false) with check (false);

-- ---------------------------------------------------------------- favoriler / bildirimler
create policy "favorites_owner_all" on public.favorites
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "favorites_no_anon" on public.favorites
  for all to anon using (false) with check (false);

create policy "notifications_owner_read" on public.notifications
  for select to authenticated using (user_id = auth.uid());

create policy "notifications_owner_update" on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notifications_no_anon" on public.notifications
  for all to anon using (false) with check (false);

-- ---------------------------------------------------------------- pazarlama
-- İstemci yalnızca izinli, doğrulanmamış istemci olaylarını ekleyebilir.
create policy "marketing_events_client_insert" on public.marketing_events
  for insert to anon, authenticated with check (
    verified = false
    and name in ('page_view','service_view','booking_started')
  );

create policy "marketing_events_no_client_read" on public.marketing_events
  for select to anon, authenticated using (false);

create policy "referral_rules_public_read" on public.referral_rules
  for select to anon, authenticated using (true);

create policy "referral_rules_no_client_write" on public.referral_rules
  for all to anon, authenticated using (false) with check (false);
