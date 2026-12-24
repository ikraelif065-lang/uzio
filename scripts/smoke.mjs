/**
 * Uçtan uca API duman testi. Geliştirme sunucusu çalışırken:
 *   node scripts/smoke.mjs
 * Test verileri .data/ altındaki yerel veritabanına yazılır.
 */
const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:3000";
let passed = 0;
let failed = 0;

function check(name, condition, extra = "") {
  if (condition) {
    passed += 1;
    console.log(`[OK] ${name} ${extra}`);
  } else {
    failed += 1;
    console.log(`[FAIL] ${name} ${extra}`);
  }
}

class Client {
  constructor() {
    this.cookie = "";
  }
  async request(path, options = {}) {
    const headers = { ...(options.headers ?? {}) };
    if (this.cookie) headers.cookie = this.cookie;
    const response = await fetch(`${BASE}${path}`, { ...options, headers, redirect: "manual" });
    const setCookie = response.headers.getSetCookie?.() ?? [];
    for (const item of setCookie) {
      const pair = item.split(";")[0];
      if (pair.startsWith("uzio_session=")) this.cookie = pair;
      if (pair.startsWith("uzio_admin=")) this.adminCookie = pair;
    }
    return response;
  }
  async json(path, options = {}) {
    const response = await this.request(path, options);
    const data = await response.json().catch(() => null);
    return { response, data };
  }
  postJson(path, body, method = "POST") {
    return this.json(path, {
      method,
      headers: { "Content-Type": "application/json", Origin: BASE },
      body: JSON.stringify(body),
    });
  }
}

const customer = new Client();
const expert = new Client();
const anon = new Client();

/* 1. Oturum ve demo giriş */
{
  const { data } = await anon.json("/api/auth/session");
  check("oturumsuz session null", data?.ok === true && data.user === null);
  const login = await customer.postJson("/api/auth/login", {
    email: "musteri@uzio.test",
    password: "UzioDemo123!",
  });
  check("müşteri girişi", login.response.status === 200 && login.data?.user?.role === "customer");
  const bad = await anon.postJson("/api/auth/login", { email: "musteri@uzio.test", password: "yanlis" });
  check("yanlış şifre 401", bad.response.status === 401);
  const expertLogin = await expert.postJson("/api/auth/login", {
    email: "uzman@uzio.test",
    password: "UzioDemo123!",
  });
  check("uzman girişi", expertLogin.response.status === 200 && expertLogin.data?.user?.role === "expert");
}

/* 2. Müsaitlik ve randevu */
let appointmentId = "";
{
  const { data } = await anon.json("/api/availability?expert=selin-aydin");
  const days = data?.days ?? [];
  const day = days.find((item) => item.slots.some((slot) => slot.available));
  check("müsaitlik döndü", Boolean(day), `gün=${days.length}`);
  if (day) {
    const slot = day.slots.find((item) => item.available);
    const unauth = await anon.postJson("/api/appointments", {
      expertSlug: "selin-aydin",
      serviceSlug: "bireysel-terapi-seansi",
      date: day.date,
      time: slot.time,
    });
    check("oturumsuz randevu 401", unauth.response.status === 401);

    const created = await customer.postJson("/api/appointments", {
      expertSlug: "selin-aydin",
      serviceSlug: "bireysel-terapi-seansi",
      date: day.date,
      time: slot.time,
      referralCode: "UZIO-SELIN-AYDIN",
      utmSource: "instagram",
      utmMedium: "social",
      utmCampaign: "e2e-test",
    });
    appointmentId = created.data?.appointmentId ?? "";
    check("randevu oluşturuldu", created.response.status === 201 && Boolean(appointmentId));

    const duplicate = await customer.postJson("/api/appointments", {
      expertSlug: "selin-aydin",
      serviceSlug: "bireysel-terapi-seansi",
      date: day.date,
      time: slot.time,
    });
    check("dolu saat tekrar alınamaz (400)", duplicate.response.status === 400, duplicate.data?.message ?? "");

    /* 3. Ödeme */
    const checkout = await customer.postJson("/api/payments/checkout", { kind: "appointment", appointmentId });
    check("ödeme başlatıldı (test modu)", checkout.response.status === 200 && checkout.data?.paymentId);
    const badPay = await anon.postJson("/api/payments/test/complete", { paymentId: checkout.data?.paymentId });
    check("oturumsuz ödeme 401", badPay.response.status === 401);
    const pay = await customer.postJson("/api/payments/test/complete", { paymentId: checkout.data?.paymentId });
    check("test ödemesi tamamlandı", pay.response.status === 200 && pay.data?.ok === true);
  }
}

/* 4. Müşteri paneli */
{
  const { data } = await customer.json("/api/me/panel");
  const apt = data?.appointments?.find((item) => item.id === appointmentId);
  check("panelde onaylı randevu", apt?.status === "confirmed");
  const unauth = await anon.json("/api/me/panel");
  check("panel oturumsuz 401", unauth.response.status === 401);
}

/* 5. Uzman paneli ve tamamlama */
{
  const { data } = await expert.json("/api/expert/panel");
  const apt = data?.appointments?.find((item) => item.id === appointmentId);
  check("uzman panelinde randevu", Boolean(apt), apt?.status ?? "");
  const wrong = await customer.json(`/api/expert/appointments/${appointmentId}/complete`, { method: "POST", headers: { Origin: BASE } });
  check("müşteri uzman işlemi yapamaz (403)", wrong.response.status === 403);
  const complete = await expert.json(`/api/expert/appointments/${appointmentId}/complete`, {
    method: "POST",
    headers: { Origin: BASE },
  });
  check("uzman görüşmeyi tamamladı", complete.response.status === 200 && complete.data?.ok === true);
  const again = await expert.json(`/api/expert/appointments/${appointmentId}/complete`, {
    method: "POST",
    headers: { Origin: BASE },
  });
  check("tamamlanan tekrar tamamlanamaz (409)", again.response.status === 409);
}

/* 6. Yorum */
{
  const short = await customer.postJson("/api/reviews", { appointmentId, rating: 5, comment: "kısa" });
  check("kısa yorum 400", short.response.status === 400);
  const review = await customer.postJson("/api/reviews", {
    appointmentId,
    rating: 5,
    comment: "E2E test yorumu: süreç çok net ve ilgiliydi, teşekkürler.",
  });
  check("yorum kaydedildi", review.response.status === 201 && review.data?.ok === true);
  const duplicate = await customer.postJson("/api/reviews", {
    appointmentId,
    rating: 4,
    comment: "İkinci yorum denemesi olmamalı.",
  });
  check("ikinci yorum 409", duplicate.response.status === 409);
  const list = await anon.json("/api/experts/selin-aydin/reviews");
  check("yorum profilde listelendi", list.data?.reviews?.some((item) => item.id === review.data?.id));
  const panel = await customer.json("/api/me/panel");
  const apt = panel.data?.appointments?.find((item) => item.id === appointmentId);
  check("panelde değerlendirildi", apt?.reviewed === true);
}

/* 7. Paket satın alma */
{
  const checkout = await customer.postJson("/api/payments/checkout", {
    kind: "purchase",
    serviceSlug: "bireysel-terapi-seansi",
    packageId: "dort",
  });
  check("paket ödemesi başlatıldı", checkout.response.status === 200 && checkout.data?.paymentId);
  const pay = await customer.postJson("/api/payments/test/complete", { paymentId: checkout.data?.paymentId });
  check("paket ödemesi tamamlandı", pay.response.status === 200 && pay.data?.ok === true);
  const panel = await customer.json("/api/me/panel");
  check("panelde aktif paket", panel.data?.purchases?.some((item) => item.status === "paid"));
}

/* 8. Favoriler ve profil */
{
  const fav = await customer.postJson("/api/favorites", { expertSlug: "selin-aydin" });
  check("favori eklendi", fav.response.status === 200 && fav.data?.favorite === true);
  const remove = await customer.postJson("/api/favorites", { expertSlug: "selin-aydin" });
  check("favori kaldırıldı", remove.response.status === 200 && remove.data?.favorite === false);
  const profile = await customer.postJson("/api/me/profile", { name: "Elif Yılmaz", phone: "05324186290", city: "İstanbul" }, "PATCH");
  check("profil güncellendi", profile.response.status === 200 && profile.data?.ok === true);
  const invalid = await customer.postJson("/api/me/profile", { name: "A", phone: "123", city: "İstanbul" }, "PATCH");
  check("geçersiz profil 400", invalid.response.status === 400);
}

/* 9. Uzman kaydı (belge + TC) ve admin doğrulama */
{
  const form = new FormData();
  form.set("role", "expert");
  form.set("name", "E2E Test Uzman");
  form.set("email", `e2e-${Date.now()}@uzio.test`);
  form.set("phone", "");
  form.set("password", "UzioDemo123!");
  form.set("terms", "true");
  form.set("category", "yazilim");
  form.set("expertise", "Bugüne kadar hata ayıklayıcı");
  form.set("experience", "3-5");
  form.set("tcNo", "10000000146");
  form.set("school", "Test Üniversitesi");
  form.set("document", new Blob(["%PDF-1.4 test"], { type: "application/pdf" }), "diploma.pdf");
  const newExpert = new Client();
  const register = await newExpert.json("/api/auth/register", {
    method: "POST",
    headers: { Origin: BASE },
    body: form,
  });
  check("uzman kaydı başarılı", register.response.status === 201 && register.data?.user?.role === "expert", JSON.stringify(register.data?.errors ?? ""));

  const badTcForm = new FormData();
  badTcForm.set("role", "expert");
  badTcForm.set("name", "Hatali Tc");
  badTcForm.set("email", `e2e-bad-${Date.now()}@uzio.test`);
  badTcForm.set("password", "UzioDemo123!");
  badTcForm.set("terms", "true");
  badTcForm.set("category", "yazilim");
  badTcForm.set("expertise", "Test");
  badTcForm.set("tcNo", "12345678901");
  badTcForm.set("school", "Test Üniversitesi");
  badTcForm.set("document", new Blob(["x"], { type: "application/pdf" }), "diploma.pdf");
  const badTc = await new Client().json("/api/auth/register", { method: "POST", headers: { Origin: BASE }, body: badTcForm });
  check("geçersiz TC 400", badTc.response.status === 400 && badTc.data?.errors?.tcNo);

  const panel = await newExpert.json("/api/expert/panel");
  check("yeni uzman paneli açılıyor", panel.response.status === 200 && panel.data?.profile?.verified === false);
  const slug = panel.data?.profile?.slug ?? "";
  const profilePage = await anon.request(`/uzman/${slug}`);
  check("yeni uzman profili açılıyor", profilePage.status === 200);
  const profileHtml = await profilePage.text();
  check("profilde doğrulama bekliyor", profileHtml.includes("Doğrulama bekliyor"));

  const admin = new Client();
  const adminLogin = await admin.postJson("/api/admin/auth/login", { password: "uzio-admin-2026" });
  check("admin girişi", adminLogin.response.status === 200);
  admin.cookie = admin.adminCookie ?? "";
  const applications = await admin.json("/api/admin/experts");
  const application = applications.data?.applications?.find((item) => item.slug === slug);
  check("admin başvuruyu görüyor", Boolean(application) && Boolean(application?.document?.id));
  if (application) {
    const doc = await admin.request(`/api/admin/documents/${application.document.id}`);
    check("admin belgeyi indirebiliyor", doc.status === 200 && (doc.headers.get("content-type") ?? "").includes("pdf"));
    const anonDoc = await anon.request(`/api/admin/documents/${application.document.id}`);
    check("belge oturumsuz 401", anonDoc.status === 401);
    const verify = await admin.postJson(`/api/admin/experts/${application.id}/verify`, { approved: true });
    check("admin doğruladı", verify.response.status === 200 && verify.data?.verified === true);
    const panel2 = await newExpert.json("/api/expert/panel");
    check("uzman doğrulanmış görünüyor", panel2.data?.profile?.verified === true);
    const profileHtml2 = await (await anon.request(`/uzman/${slug}`)).text();
    check("profilde doğrulanmış rozeti", profileHtml2.includes("Doğrulanmış"));
  }
}

/* 10. Güvenlik: sunucu doğrulamalı olaylar istemciden reddedilir */
{
  const blocked = await customer.postJson("/api/marketing/events", {
    name: "payment_succeeded",
    visitorId: "smoke-visitor-12345",
    path: "/",
  });
  check("payment_succeeded istemciden 403", blocked.response.status === 403);
  const reviewEvent = await customer.postJson("/api/marketing/events", {
    name: "review_submitted",
    visitorId: "smoke-visitor-12345",
    path: "/",
  });
  check("review_submitted istemciden 403", reviewEvent.response.status === 403);
}

/* 11. Yeni uzman: hizmet yönetimi, takvim, keşfet listesi */
{
  const e2e = new Client();
  const form = new FormData();
  const stamp = Date.now();
  const expertName = `Sprint Uzman ${stamp}`;
  form.set("role", "expert");
  form.set("name", expertName);
  form.set("email", `sprint-${stamp}@uzio.test`);
  form.set("password", "UzioDemo123!");
  form.set("terms", "true");
  form.set("category", "kariyer");
  form.set("expertise", "Kariyer Danışmanı");
  form.set("experience", "3-5");
  form.set("tcNo", "10000000146");
  form.set("school", "Test Üniversitesi");
  form.set("document", new Blob(["%PDF-1.4 test"], { type: "application/pdf" }), "sertifika.pdf");
  const reg = await e2e.json("/api/auth/register", { method: "POST", headers: { Origin: BASE }, body: form });
  check("sprint uzman kaydı", reg.response.status === 201, JSON.stringify(reg.data?.errors ?? ""));
  const e2ePanel = await e2e.json("/api/expert/panel");
  const expertSlug = e2ePanel.data?.profile?.slug ?? "";
  check("yeni uzman slug alındı", Boolean(expertSlug), expertSlug);
  check("demo uzman panel hizmetleri düzenlenemez", (await expert.json("/api/expert/panel")).data?.services?.every((s) => s.editable === false));

  const unauthSvc = await anon.postJson("/api/expert/services", { title: "Yetkisiz hizmet", category: "kariyer", summary: "Yetkisiz hizmet denemesi.", description: "Yetkisiz hizmet açıklaması otuz karakterden uzun olmalı burada.", durationMin: 45, format: "Online", price: 500, includes: "" });
  check("hizmet oluşturma oturumsuz 401", unauthSvc.response.status === 401);
  const customerSvc = await customer.postJson("/api/expert/services", { title: "Müşteri hizmeti", category: "kariyer", summary: "Müşteri hizmet denemesi.", description: "Müşteri hizmet açıklaması otuz karakterden uzun olmalı burada.", durationMin: 45, format: "Online", price: 500, includes: "" });
  check("müşteri hizmet oluşturamaz 403", customerSvc.response.status === 403);
  const invalidSvc = await e2e.postJson("/api/expert/services", { title: "x", category: "yok", summary: "kısa", description: "kısa", durationMin: 5, format: "Online", price: 10, includes: "" });
  check("geçersiz hizmet 400", invalidSvc.response.status === 400 && Boolean(invalidSvc.data?.errors));

  const create = await e2e.postJson("/api/expert/services", {
    title: "Kariyer Analiz Seansı",
    category: "kariyer",
    summary: "Kariyer hedeflerini netleştiren birebir analiz seansı.",
    description: "Bu hizmette mevcut deneyimlerini ve hedeflerini birlikte değerlendirip yazılı bir yol haritası çıkarıyoruz.",
    durationMin: 45,
    format: "Online",
    price: 750,
    includes: "45 dakikalık görüşme\nYazılı yol haritası",
  });
  const serviceSlug = create.data?.service?.slug ?? "";
  check("hizmet oluşturuldu", create.response.status === 201 && Boolean(serviceSlug), serviceSlug);
  const servicePage = await anon.request(`/hizmet/${serviceSlug}`);
  const serviceHtml = await servicePage.text();
  check("hizmet sayfası açılıyor", servicePage.status === 200 && serviceHtml.includes("Kariyer Analiz Seansı"));

  const servicesNow = (await e2e.json("/api/expert/panel")).data?.services ?? [];
  const serviceId = servicesNow.find((s) => s.slug === serviceSlug)?.id ?? "";
  check("hizmet panelde listeleniyor", Boolean(serviceId) && servicesNow[0]?.editable === true);
  const update = await e2e.postJson(`/api/expert/services/${serviceId}`, {
    title: "Kariyer Analiz Seansı",
    category: "kariyer",
    summary: "Kariyer hedeflerini netleştiren birebir analiz seansı.",
    description: "Bu hizmette mevcut deneyimlerini ve hedeflerini birlikte değerlendirip yazılı bir yol haritası çıkarıyoruz.",
    durationMin: 45,
    format: "Online",
    price: 800,
    includes: "45 dakikalık görüşme",
  }, "PATCH");
  check("hizmet güncellendi", update.response.status === 200 && update.data?.service?.price === 800);
  const otherExpertUpdate = await expert.postJson(`/api/expert/services/${serviceId}`, { title: "Başkası", category: "kariyer", summary: "Başka uzmanın hizmetini düzenleme denemesi.", description: "Bu açıklama otuz karakterden uzundur ve reddedilmelidir.", durationMin: 45, format: "Online", price: 500, includes: "" }, "PATCH");
  check("başka uzman hizmeti düzenleyemez 404", otherExpertUpdate.response.status === 404);

  const throwaway = await e2e.postJson("/api/expert/services", {
    title: "Silinecek Hizmet",
    category: "kariyer",
    summary: "Silme testi için oluşturulmuş geçici hizmet.",
    description: "Bu hizmet silme testi için oluşturulmuştur ve otuz karakterden uzundur.",
    durationMin: 30,
    format: "Online",
    price: 300,
    includes: "",
  });
  const throwawayId = throwaway.data?.service?.slug
    ? ((await e2e.json("/api/expert/panel")).data?.services ?? []).find((s) => s.slug === throwaway.data.service.slug)?.id ?? ""
    : "";
  const del = await e2e.json(`/api/expert/services/${throwawayId}`, { method: "DELETE", headers: { Origin: BASE } });
  check("hizmet silindi", del.response.status === 200 && del.data?.ok === true);
  const delPage = await anon.request(`/hizmet/${throwaway.data?.service?.slug ?? "yok"}`);
  const delHtml = await delPage.text();
  check("silinen hizmet bulunamadı", delHtml.includes("Aradığın sayfa bulunamadı"));

  const badCal = await e2e.postJson("/api/expert/availability", { days: [{ weekday: 1, times: ["25:00"] }] }, "PUT");
  check("geçersiz takvim saati 400", badCal.response.status === 400);
  const cal = await e2e.postJson("/api/expert/availability", {
    days: [
      { weekday: 1, times: ["10:00", "11:00"] },
      { weekday: 3, times: ["14:00", "15:00"] },
    ],
  }, "PUT");
  check("takvim kaydedildi", cal.response.status === 200 && cal.data?.ok === true);
  const avail = await anon.json(`/api/availability?expert=${expertSlug}`);
  check("yeni uzman müsaitliği yansıdı", (avail.data?.days ?? []).some((d) => d.slots.some((s) => s.time === "10:00")));

  const beforeVerifyList = await (await anon.request("/uzmanlar")).text();
  check("doğrulanmamış uzman keşfette yok", !beforeVerifyList.includes(expertName));

  const admin = new Client();
  await admin.postJson("/api/admin/auth/login", { password: "uzio-admin-2026" });
  admin.cookie = admin.adminCookie ?? "";
  const apps = await admin.json("/api/admin/experts");
  const app = apps.data?.applications?.find((item) => item.slug === expertSlug);
  if (app) {
    await admin.postJson(`/api/admin/experts/${app.id}/verify`, { approved: true });
  }
  check("sprint uzman doğrulandı", Boolean(app));
  const list = await (await anon.request("/uzmanlar")).text();
  check("doğrulanan uzman keşfette", list.includes(expertName) && list.includes("Kariyer Analiz Seansı"));
  const search = await (await anon.request(`/uzmanlar?q=${encodeURIComponent(expertName)}`)).text();
  check("keşfet aramasında uzman bulunuyor", search.includes(expertName));
  const filter = await (await anon.request("/uzmanlar?kategori=kariyer&fiyat=500-800")).text();
  check("kategori + fiyat filtresi yeni uzman hizmetini getiriyor", filter.includes(expertName));

  const sitemap = await (await anon.request("/sitemap.xml")).text();
  check("sitemap yeni uzman ve hizmeti içeriyor", sitemap.includes(`/uzman/${expertSlug}`) && sitemap.includes(`/hizmet/${serviceSlug}`));

  /* 12. Yeni uzmanın hizmetiyle uçtan uca randevu + yorum + puan */
  const day = (avail.data?.days ?? []).find((item) => item.slots.some((slot) => slot.available));
  const slot = day?.slots.find((item) => item.available);
  if (day && slot) {
    const booked = await customer.postJson("/api/appointments", {
      expertSlug,
      serviceSlug,
      date: day.date,
      time: slot.time,
    });
    check("yeni uzman için randevu", booked.response.status === 201, booked.data?.message ?? "");
    const checkout = await customer.postJson("/api/payments/checkout", { kind: "appointment", appointmentId: booked.data?.appointmentId });
    const pay = await customer.postJson("/api/payments/test/complete", { paymentId: checkout.data?.paymentId });
    check("yeni uzman ödemesi", pay.response.status === 200 && pay.data?.ok === true);
    const done = await e2e.json(`/api/expert/appointments/${booked.data?.appointmentId}/complete`, { method: "POST", headers: { Origin: BASE } });
    check("yeni uzman görüşmeyi tamamladı", done.response.status === 200 && done.data?.ok === true);
    const rev = await customer.postJson("/api/reviews", { appointmentId: booked.data?.appointmentId, rating: 5, comment: "Yeni uzman test yorumu, çok faydalı bir seanstı." });
    check("yeni uzmana yorum", rev.response.status === 201);
    const dbProfileHtml = await (await anon.request(`/uzman/${expertSlug}`)).text();
    check("yeni uzman profili yorumları istemcide yüklüyor", dbProfileHtml.includes("ExpertReviews") || dbProfileHtml.includes("Değerlendirmeler"));
    const dbReviews = await anon.json(`/api/experts/${expertSlug}/reviews`);
    check("yeni uzman yorumu API'de", dbReviews.data?.reviews?.some((item) => item.comment.includes("Yeni uzman test yorumu")));
    check("yeni uzman puanı profilde", dbProfileHtml.includes("5,0") && dbProfileHtml.includes("tamamlanan görüşme"));
    const panelAfter = await e2e.json("/api/expert/panel");
    check("yeni uzman panelinde tamamlanan görüşme", (panelAfter.data?.stats?.completedCount ?? 0) >= 1);
    const sched = panelAfter.data?.schedule;
    check("yeni uzman takvimi düzenlenebilir", sched?.editable === true && sched.days.some((d) => d.times.includes("10:00")));
  } else {
    check("yeni uzman için uygun gün bulunamadı", false);
  }
}

/* 13. Profil fotoğrafı yükleme */
{
  const e2e = new Client();
  const stamp = Date.now();
  const form = new FormData();
  form.set("role", "expert");
  form.set("name", `Foto Uzman ${stamp}`);
  form.set("email", `foto-${stamp}@uzio.test`);
  form.set("password", "UzioDemo123!");
  form.set("terms", "true");
  form.set("category", "tasarim");
  form.set("expertise", "Fotoğraf test uzmanı");
  form.set("experience", "1-3");
  form.set("tcNo", "10000000146");
  form.set("school", "Test Üniversitesi");
  form.set("document", new Blob(["%PDF-1.4 test"], { type: "application/pdf" }), "belge.pdf");
  const reg = await e2e.json("/api/auth/register", { method: "POST", headers: { Origin: BASE }, body: form });
  check("foto uzman kaydı", reg.response.status === 201);
  const panel = await e2e.json("/api/expert/panel");
  const slug = panel.data?.profile?.slug ?? "";
  check("foto olmadan panelde photo null", panel.data?.profile?.photo === null, String(panel.data?.profile?.photo));
  const profileBefore = await (await anon.request(`/uzman/${slug}`)).text();
  check("foto yokken baş harf avatarı", !profileBefore.includes(`/api/experts/${slug}/photo`));

  const noPhoto = await anon.request(`/api/experts/${slug}/photo`);
  check("foto yokken 404", noPhoto.status === 404);

  // Geçerli 1x1 PNG (base64)
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  const noAuthForm = new FormData();
  noAuthForm.set("photo", new Blob([png], { type: "image/png" }), "avatar.png");
  const unauthUpload = await anon.json("/api/expert/photo", { method: "POST", headers: { Origin: BASE }, body: noAuthForm });
  check("oturumsuz foto yükleme 401", unauthUpload.response.status === 401);

  const custForm = new FormData();
  custForm.set("photo", new Blob([png], { type: "image/png" }), "avatar.png");
  const custUpload = await customer.json("/api/expert/photo", { method: "POST", headers: { Origin: BASE }, body: custForm });
  check("müşteri foto yükleyemez 403", custUpload.response.status === 403);

  const badForm = new FormData();
  badForm.set("photo", new Blob(["bu bir resim degil"], { type: "image/png" }), "sahte.png");
  const badUpload = await e2e.json("/api/expert/photo", { method: "POST", headers: { Origin: BASE }, body: badForm });
  check("sahte resim 400", badUpload.response.status === 400, badUpload.data?.error ?? "");

  const wrongTypeForm = new FormData();
  wrongTypeForm.set("photo", new Blob([png], { type: "image/gif" }), "avatar.gif");
  const wrongType = await e2e.json("/api/expert/photo", { method: "POST", headers: { Origin: BASE }, body: wrongTypeForm });
  check("desteklenmeyen tür 400", wrongType.response.status === 400);

  const bigForm = new FormData();
  bigForm.set("photo", new Blob([Buffer.concat([png, Buffer.alloc(2 * 1024 * 1024 + 10)])], { type: "image/png" }), "buyuk.png");
  const bigUpload = await e2e.json("/api/expert/photo", { method: "POST", headers: { Origin: BASE }, body: bigForm });
  check("2MB üstü foto reddedilir (400/413)", bigUpload.response.status === 400 || bigUpload.response.status === 413, String(bigUpload.response.status));

  const okForm = new FormData();
  okForm.set("photo", new Blob([png], { type: "image/png" }), "avatar.png");
  const upload = await e2e.json("/api/expert/photo", { method: "POST", headers: { Origin: BASE }, body: okForm });
  check("foto yüklendi", upload.response.status === 200 && upload.data?.ok === true, String(upload.data?.photo));
  const storedUrl = upload.data?.photo ?? "";
  check("panelde foto adresi döndü", storedUrl.includes(`/api/experts/${slug}/photo`));

  const served = await anon.request(storedUrl.replace(BASE, ""));
  const bytes = new Uint8Array(await served.arrayBuffer());
  check("foto sunuluyor", served.status === 200 && served.headers.get("content-type") === "image/png" && bytes.length === png.length);

  // Doğrula ve keşfet/profil sayfalarında foto görünsün
  const admin = new Client();
  await admin.postJson("/api/admin/auth/login", { password: "uzio-admin-2026" });
  admin.cookie = admin.adminCookie ?? "";
  const apps = await admin.json("/api/admin/experts");
  const app = apps.data?.applications?.find((item) => item.slug === slug);
  if (app) await admin.postJson(`/api/admin/experts/${app.id}/verify`, { approved: true });
  const profileAfter = await (await anon.request(`/uzman/${slug}`)).text();
  check("profilde yüklenen foto kullanılıyor", profileAfter.includes(`/api/experts/${slug}/photo`));
  const listHtml = await (await anon.request(`/uzmanlar?q=${encodeURIComponent(`Foto Uzman ${stamp}`)}`)).text();
  check("keşfet kartında foto kullanılıyor", listHtml.includes(`/api/experts/${slug}/photo`));

  // Yeni uzman başka uzmana foto yükleyemez (kendi hesabıyla sadece kendi fotoğrafı)
  const otherPanel = await expert.json("/api/expert/panel");
  check("örnek uzmanın fotoğrafı statik yoldan gelir", otherPanel.data?.profile?.photo === "/experts/selin-aydin.jpg");

  // Foto kaldırma
  const delRes = await e2e.json("/api/expert/photo", { method: "DELETE", headers: { Origin: BASE } });
  check("foto kaldırıldı", delRes.response.status === 200 && delRes.data?.photo === null);
  const afterDel = await anon.request(`/api/experts/${slug}/photo`);
  check("kaldırılan foto 404", afterDel.status === 404);
}

/* 14. Belgeler dosya sistemine değil veritabanına yazılır */
{
  const admin = new Client();
  await admin.postJson("/api/admin/auth/login", { password: "uzio-admin-2026" });
  admin.cookie = admin.adminCookie ?? "";
  const apps = await admin.json("/api/admin/experts");
  const withDoc = (apps.data?.applications ?? []).find((item) => item.document?.id);
  check("belge kaydı var", Boolean(withDoc));
  if (withDoc) {
    const res = await admin.request(`/api/admin/documents/${withDoc.document.id}`);
    check("belge DB'den indirilebiliyor", res.status === 200 && (res.headers.get("content-type") ?? "").includes("pdf"));
  }
}

console.log(`\nSonuç: ${passed} geçti, ${failed} başarısız`);
process.exit(failed > 0 ? 1 : 0);
