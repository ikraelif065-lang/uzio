import type { Service, ServicePackage } from "@/lib/types";

function round10(value: number): number {
  return Math.round(value / 10) * 10;
}

function tiers(base: number, durationMin: number): ServicePackage[] {
  return [
    {
      id: "tek",
      name: "Tek Seans",
      description: "Tek seferlik birebir görüşme.",
      durationMin,
      sessions: 1,
      price: base,
      features: [
        "1 birebir seans",
        `${durationMin} dakika görüşme`,
        "Online görüşme bağlantısı",
      ],
    },
    {
      id: "dort",
      name: "4 Seanslık Paket",
      description: "Düzenli ilerlemek için 4 seans.",
      durationMin,
      sessions: 4,
      price: round10(base * 4 * 0.9),
      features: [
        "4 birebir seans",
        "%10 tasarruf",
        "Esnek randevu planlama",
      ],
      popular: true,
    },
    {
      id: "sekiz",
      name: "8 Seanslık Paket",
      description: "Uzun vadeli gelişim için 8 seans.",
      durationMin,
      sessions: 8,
      price: round10(base * 8 * 0.85),
      features: [
        "8 birebir seans",
        "%15 tasarruf",
        "Esnek randevu planlama",
        "İlerleme takibi",
      ],
    },
  ];
}

export const services: Service[] = [
  {
    slug: "bireysel-terapi-seansi",
    title: "Bireysel Terapi Seansı",
    category: "danismanlik",
    expertSlug: "selin-aydin",
    summary:
      "Kaygı, stres, ilişkiler ve öz değer gibi konularda güvenli bir alanda birebir görüşme.",
    description: [
      "Bu seans, yaşadığın zorlukları yargılanmadan konuşabileceğin birebir bir görüşmedir. İlk seansta ihtiyaçlarını ve hedeflerini birlikte netleştiriyoruz.",
      "Süreç boyunca bilişsel davranışçı teknikler ve şema çalışmalarıyla düşünce, duygu ve davranış kalıplarını anlamaya odaklanıyoruz. Görüşmeler online gerçekleşir.",
    ],
    durationMin: 50,
    format: "Online",
    price: 900,
    rating: 4.9,
    reviewCount: 86,
    popular: true,
    includes: [
      "50 dakikalık birebir online görüşme",
      "İhtiyaç değerlendirmesi ve süreç planı",
      "Seans sonrası kısa öneri notu",
      "Esnek randevu planlama",
    ],
    packages: tiers(900, 50),
  },
  {
    slug: "cift-terapisi",
    title: "Çift Terapisi Seansı",
    category: "danismanlik",
    expertSlug: "selin-aydin",
    summary:
      "İletişim sorunları ve ilişki dinamikleri üzerine birlikte çalıştığımız çift görüşmesi.",
    description: [
      "Çift terapisi seansı, ilişkinizdeki iletişim kalıplarını ve tekrarlayan çatışmaları daha yakından tanımanız için yapılandırılmış bir görüşmedir.",
      "Her iki tarafın da kendini eşit biçimde ifade edebildiği bir çerçeve kuruyor, günlük pratikte uygulanabilir iletişim adımları belirliyoruz.",
    ],
    durationMin: 80,
    format: "Online",
    price: 1500,
    rating: 4.8,
    reviewCount: 32,
    includes: [
      "80 dakikalık çift görüşmesi",
      "İlişki değerlendirmesi",
      "İletişim pratiği önerileri",
      "İki taraf için ortak süreç planı",
    ],
    packages: tiers(1500, 80),
  },
  {
    slug: "lgs-matematik-ozel-ders",
    title: "LGS Matematik Özel Ders",
    category: "ozel-ders",
    expertSlug: "mehmet-yilmaz",
    summary:
      "LGS'ye hazırlanan 8. sınıf öğrencileri için konu anlatımı ve soru çözümü odaklı birebir ders.",
    description: [
      "Dersler öğrencinin mevcut seviyesine göre planlanır. Konu eksiklerini kapatmanın yanında yeni nesil sorularla düşünme ve yorumlama becerisi geliştiriyoruz.",
      "Her derste kısa bir hatırlatma, ardından bol soru çözümü ve zorlandığı noktaların birlikte analizi yer alır. Düzenli mini denemelerle gelişim takip edilir.",
    ],
    durationMin: 60,
    format: "Online / Yüz yüze",
    price: 450,
    rating: 4.8,
    reviewCount: 64,
    popular: true,
    includes: [
      "60 dakikalık birebir ders",
      "Seviye tespiti ve ders planı",
      "Konu anlatımı ve soru çözümü",
      "Düzenli gelişim takibi",
    ],
    packages: tiers(450, 60),
  },
  {
    slug: "ayt-matematik-kampi",
    title: "AYT Matematik Kampı",
    category: "ozel-ders",
    expertSlug: "mehmet-yilmaz",
    summary:
      "Üniversite sınavına hazırlanan öğrenciler için yoğunlaştırılmış AYT matematik çalışması.",
    description: [
      "Kamp dersleri, AYT matematikte yüksek soru çözme hızı ve isabet oranı hedefleyen öğrenciler için tasarlanmıştır. Türev, integral ve trigonometri gibi konuları derinlemesine ele alıyoruz.",
      "Her seansta çıkmış soru tipleri üzerinden pratik yapıyor, sınav stratejisi ve zaman yönetimi konusunda da yönlendirme veriyoruz.",
    ],
    durationMin: 90,
    format: "Online",
    price: 700,
    rating: 4.9,
    reviewCount: 21,
    includes: [
      "90 dakikalık yoğun ders",
      "Çıkmış soru analizi",
      "Sınav stratejisi ve zaman yönetimi",
      "Konu bazlı ödevlendirme",
    ],
    packages: tiers(700, 90),
  },
  {
    slug: "birebir-ingilizce-konusma-dersi",
    title: "Birebir İngilizce Konuşma Dersi",
    category: "yabanci-dil",
    expertSlug: "zeynep-kaya",
    summary:
      "Konuşma öncelikli, ilgi alanlarına göre planlanan birebir İngilizce pratik dersi.",
    description: [
      "Bu derste amacımız İngilizceyi akıcı ve özgüvenle konuşabilmen. Gramer ezberinden çok gerçek hayat senaryoları ve günlük konular üzerinden pratik yapıyoruz.",
      "Ders seviyene ve hedeflerine göre planlanır. Konuşma sırasında yapılan küçük hataları nazikçe düzeltiyor, kelime dağarcığını doğal biçimde genişletiyoruz.",
    ],
    durationMin: 50,
    format: "Online",
    price: 400,
    rating: 4.9,
    reviewCount: 98,
    popular: true,
    includes: [
      "50 dakikalık birebir online ders",
      "Seviye değerlendirmesi",
      "Kişiye özel konuşma planı",
      "Ders sonrası kelime listesi",
    ],
    packages: tiers(400, 50),
  },
  {
    slug: "ielts-hazirlik-paketi",
    title: "IELTS Hazırlık Dersi",
    category: "yabanci-dil",
    expertSlug: "zeynep-kaya",
    summary:
      "Hedef skora yönelik okuma, yazma, dinleme ve konuşma becerilerini geliştiren birebir hazırlık dersi.",
    description: [
      "IELTS hazırlığında hedefin olan skora ulaşmak için dört beceriyi dengeli biçimde çalışıyoruz. Sınav formatını ve değerlendirme kriterlerini birlikte inceliyoruz.",
      "Yazma ve konuşma bölümlerinde birebir geri bildirim veriyor, sık yapılan hataları ve puan kaybettiren noktaları birlikte analiz ediyoruz.",
    ],
    durationMin: 60,
    format: "Online",
    price: 650,
    rating: 4.8,
    reviewCount: 39,
    includes: [
      "60 dakikalık birebir ders",
      "Hedef skor değerlendirmesi",
      "Yazma ve konuşma geri bildirimi",
      "Deneme sınavı analizi",
    ],
    packages: tiers(650, 60),
  },
  {
    slug: "ui-ux-tasarim-mentorlugu",
    title: "UI/UX Tasarım Mentorluğu",
    category: "tasarim",
    expertSlug: "can-demir",
    summary:
      "Ürün tasarımı kariyerine yön vermek veya gerçek bir vaka üzerinde çalışmak isteyenler için birebir mentorluk.",
    description: [
      "Mentorluk seansları senin hedeflerine göre şekillenir: portfolyo güçlendirme, vaka çalışması kurgulama, tasarım sistemi kurma veya iş görüşmesine hazırlık.",
      "Gerçek bir ürün problemi üzerinden ilerleyerek tasarım kararlarını savunma pratiği yapıyor, sektörde çalışan bir tasarımcıdan somut geri bildirim alıyorsun.",
    ],
    durationMin: 60,
    format: "Online",
    price: 1200,
    rating: 4.8,
    reviewCount: 41,
    popular: true,
    includes: [
      "60 dakikalık birebir görüşme",
      "Hedef ve seviye değerlendirmesi",
      "Tasarım dosyası üzerinden geri bildirim",
      "Seans sonrası kaynak önerileri",
    ],
    packages: tiers(1200, 60),
  },
  {
    slug: "portfolyo-inceleme-seansi",
    title: "Portfolyo İnceleme Seansı",
    category: "tasarim",
    expertSlug: "can-demir",
    summary:
      "Tasarım portfolyonu işe alım uzmanlarının bakış açısıyla birlikte incelediğimiz odaklı geri bildirim seansı.",
    description: [
      "Bu seansta mevcut portfolyonu baştan sona birlikte inceliyoruz. Vaka çalışmalarının hikâyesi, görsel hiyerarşi ve projelerinin sunduğu katma değer üzerine konuşuyoruz.",
      "Seans sonunda hangi projeleri öne çıkarman, hangi bölümleri yeniden yazman gerektiğine dair net bir öncelik listesi veriyorum.",
    ],
    durationMin: 45,
    format: "Online",
    price: 800,
    rating: 4.7,
    reviewCount: 22,
    includes: [
      "45 dakikalık odaklı inceleme",
      "Vaka çalışması geri bildirimi",
      "Öncelikli iyileştirme listesi",
      "İşe alım bakış açısıyla değerlendirme",
    ],
    packages: tiers(800, 45),
  },
  {
    slug: "yazilim-kariyer-mentorlugu",
    title: "Yazılım Kariyer Mentorluğu",
    category: "yazilim",
    expertSlug: "emre-sahin",
    summary:
      "Kariyerinde bir sonraki adımı planlamak, teknik görüşmelere hazırlanmak ve gelişim alanlarını netleştirmek için birebir mentorluk.",
    description: [
      "Seans öncesinde hedeflerini ve mevcut deneyimini kısaca paylaşıyorsun. Görüşmede güçlü yanlarını, gelişime açık alanlarını ve somut sonraki adımları birlikte belirliyoruz.",
      "Kıdemli pozisyonlar, teknik mülakatlar ve sistem tasarımı konularında sektörde edindiğim deneyimi senin durumuna uyarlayarak paylaşıyorum.",
    ],
    durationMin: 60,
    format: "Online",
    price: 1500,
    rating: 4.9,
    reviewCount: 52,
    popular: true,
    includes: [
      "60 dakikalık birebir görüşme",
      "Kariyer hedefi analizi",
      "Somut gelişim planı",
      "Seans sonrası kaynak ve öneri listesi",
    ],
    packages: tiers(1500, 60),
  },
  {
    slug: "react-nextjs-kod-incelemesi",
    title: "React / Next.js Kod İncelemesi",
    category: "yazilim",
    expertSlug: "emre-sahin",
    summary:
      "Projenin kodunu performans, mimari ve okunabilirlik açısından birlikte incelediğimiz uygulamalı seans.",
    description: [
      "Seans öncesinde incelememi istediğin depoyu veya dosyaları paylaşıyorsun. Görüşmede kod yapını performans, bileşen mimarisi ve bakım kolaylığı açısından ele alıyoruz.",
      "Sadece sorunları söylemekle kalmıyor, önceliklendirilmiş iyileştirme adımlarını ve örnek yaklaşımları birlikte uyguluyoruz.",
    ],
    durationMin: 60,
    format: "Online",
    price: 1400,
    rating: 4.8,
    reviewCount: 27,
    includes: [
      "60 dakikalık birebir inceleme",
      "Performans ve mimari analizi",
      "Önceliklendirilmiş iyileştirme listesi",
      "Örnek kod yaklaşımları",
    ],
    packages: tiers(1400, 60),
  },
  {
    slug: "mulakat-simulasyonu",
    title: "Teknik Mülakat Simülasyonu",
    category: "yazilim",
    expertSlug: "emre-sahin",
    summary:
      "Gerçek bir teknik mülakat deneyimi yaşayıp anında geri bildirim aldığın birebir simülasyon.",
    description: [
      "Simülasyon, hedeflediğin pozisyona uygun sorularla gerçek bir mülakat formatında ilerler. Teknik bilginin yanında iletişim ve problem çözme yaklaşımını da değerlendiriyoruz.",
      "Mülakatın ardından güçlü yanlarını ve geliştirmen gereken noktaları net bir geri bildirimle paylaşıyor, sonraki adımlar için hazırlık önerileri veriyorum.",
    ],
    durationMin: 45,
    format: "Online",
    price: 1200,
    rating: 4.9,
    reviewCount: 19,
    includes: [
      "45 dakikalık mülakat simülasyonu",
      "Pozisyona uygun sorular",
      "Anında geri bildirim",
      "Hazırlık önerileri",
    ],
    packages: tiers(1200, 45),
  },
  {
    slug: "kariyer-yonlendirme-seansi",
    title: "Kariyer Yönlendirme Seansı",
    category: "kariyer",
    expertSlug: "burcu-celik",
    summary:
      "Kariyer hedeflerini netleştirmek, güçlü yanlarını keşfetmek ve sonraki adımını planlamak için birebir koçluk seansı.",
    description: [
      "Bu seans, kariyerinde bir dönüm noktasında olan veya yönünü netleştirmek isteyenler için tasarlandı. Mevcut deneyimlerini ve motivasyonlarını birlikte değerlendiriyoruz.",
      "Seans sonunda kısa vadeli ve uzun vadeli hedeflerini içeren yazılı bir yol haritası çıkarıyor, atman gereken ilk adımları belirliyoruz.",
    ],
    durationMin: 60,
    format: "Online",
    price: 750,
    rating: 4.7,
    reviewCount: 38,
    popular: true,
    includes: [
      "60 dakikalık birebir koçluk",
      "Güçlü yön analizi",
      "Yazılı kariyer yol haritası",
      "İlk adım aksiyon planı",
    ],
    packages: tiers(750, 60),
  },
  {
    slug: "cv-ve-linkedin-incelemesi",
    title: "CV ve LinkedIn İncelemesi",
    category: "kariyer",
    expertSlug: "burcu-celik",
    summary:
      "CV ve LinkedIn profilini işe alım uzmanının bakış açısıyla birlikte güçlendirdiğimiz odaklı görüşme.",
    description: [
      "Görüşme öncesinde CV ve LinkedIn profilin inceleniyor. Seans içinde hedef rolüne uygun olarak hangi deneyimlerin öne çıkarılması gerektiğini birlikte belirliyoruz.",
      "Anahtar kelimeler, başarı hikâyeleri ve profil başlığı gibi işe alım sürecinde fark yaratan detaylar üzerinde uygulamalı öneriler paylaşıyorum.",
    ],
    durationMin: 45,
    format: "Online",
    price: 550,
    rating: 4.7,
    reviewCount: 23,
    includes: [
      "45 dakikalık birebir görüşme",
      "CV ve LinkedIn analizi",
      "Hedef role özel düzeltme önerileri",
      "Anahtar kelime listesi",
    ],
    packages: tiers(550, 45),
  },
  {
    slug: "birebir-fitness-koclugu",
    title: "Birebir Fitness Koçluğu",
    category: "spor",
    expertSlug: "ahmet-arslan",
    summary:
      "Hedefine ve seviyene göre hazırlanan antrenman planıyla birebir yürüttüğümüz koçluk programı.",
    description: [
      "İlk görüşmede hedeflerini, hareket kısıtlarını ve günlük rutinini değerlendiriyoruz. Ardından sana özel bir antrenman planı hazırlıyorum.",
      "Seanslarda doğru form ve güvenli ilerleme önceliğimiz. Düzenli kontrollerle programı ihtiyaçlarına göre güncelliyoruz.",
    ],
    durationMin: 60,
    format: "Online",
    price: 500,
    rating: 4.8,
    reviewCount: 71,
    popular: true,
    includes: [
      "60 dakikalık birebir antrenman",
      "Hedef ve hareket değerlendirmesi",
      "Kişiye özel antrenman planı",
      "Düzenli program güncellemesi",
    ],
    packages: tiers(500, 60),
  },
  {
    slug: "online-antrenman-programi",
    title: "Online Antrenman Programı",
    category: "spor",
    expertSlug: "ahmet-arslan",
    summary:
      "Evinin imkânlarına ve hedefine uygun, haftalık olarak planlanan online antrenman programı.",
    description: [
      "Bu hizmet, kendi düzeninde spor yapmak isteyenler için hazırlanır. Kullanabileceğin ekipmanlara ve haftalık programına göre egzersizler seçilir.",
      "Program sana yazılı olarak iletilir; hareketlerin doğru yapılışı ve ilerleme takibi için düzenli geri bildirim paylaşılır.",
    ],
    durationMin: 45,
    format: "Online",
    price: 350,
    rating: 4.7,
    reviewCount: 41,
    includes: [
      "45 dakikalık değerlendirme görüşmesi",
      "Kişiye özel haftalık program",
      "Hareket videoları ve açıklamaları",
      "İlerleme takibi",
    ],
    packages: tiers(350, 45),
  },
  {
    slug: "piyano-dersi-baslangic",
    title: "Piyano Dersi (Başlangıç Seviyesi)",
    category: "muzik",
    expertSlug: "deniz-ozturk",
    summary:
      "Piyanoya sıfırdan başlamak isteyen çocuklar ve yetişkinler için sabırlı, kişiye özel birebir ders.",
    description: [
      "Ders, nota okumaya başlangıçtan ilk parçaları çalmaya kadar adım adım ilerler. Her öğrencinin öğrenme hızına göre tempo belirliyoruz.",
      "Teknik egzersizlerin yanında kulak eğitimi ve sevdiğin parçalar üzerinden pratik yapıyoruz. Düzenli çalışma alışkanlığı kazanman için net bir çalışma planı veriyorum.",
    ],
    durationMin: 45,
    format: "Online / Yüz yüze",
    price: 600,
    rating: 5,
    reviewCount: 31,
    popular: true,
    includes: [
      "45 dakikalık birebir ders",
      "Seviye değerlendirmesi",
      "Haftalık çalışma planı",
      "Ders notları ve kaynak önerileri",
    ],
    packages: tiers(600, 45),
  },
  {
    slug: "muzik-teorisi-dersi",
    title: "Müzik Teorisi Dersi",
    category: "muzik",
    expertSlug: "deniz-ozturk",
    summary:
      "Nota okuma, aralıklar, akorlar ve kulak eğitimi gibi temel müzik bilgilerini kapsayan birebir ders.",
    description: [
      "Müzik teorisi dersi, enstrüman çalan ya da teorisini güçlendirmek isteyen her seviyedeki öğrenciye uygun şekilde planlanır.",
      "Soyut kuralları ezberlemek yerine duyarak ve çalarak öğreniyoruz. Kulak eğitimi ve basit armoni çalışmalarıyla dersleri eğlenceli hale getiriyoruz.",
    ],
    durationMin: 45,
    format: "Online",
    price: 500,
    rating: 4.9,
    reviewCount: 16,
    includes: [
      "45 dakikalık birebir ders",
      "Seviye değerlendirmesi",
      "Uygulamalı teori ve kulak eğitimi",
      "Ders sonrası alıştırmalar",
    ],
    packages: tiers(500, 45),
  },
  {
    slug: "dijital-pazarlama-strateji-gorusmesi",
    title: "Dijital Pazarlama Strateji Görüşmesi",
    category: "danismanlik",
    expertSlug: "elif-koc",
    summary:
      "İşletmenin veya projenin dijital pazarlama yol haritasını çıkardığımız birebir danışmanlık görüşmesi.",
    description: [
      "Görüşme öncesinde mevcut hedeflerini ve kanallarını kısaca paylaşıyorsun. Seans içinde hedef kitle, kanal seçimi ve içerik stratejisini birlikte değerlendiriyoruz.",
      "Sonuçta önceliklendirilmiş, ölçülebilir hedefler içeren bir aksiyon planına sahip oluyorsun.",
    ],
    durationMin: 60,
    format: "Online",
    price: 1000,
    rating: 4.8,
    reviewCount: 32,
    popular: true,
    includes: [
      "60 dakikalık birebir görüşme",
      "Hedef kitle ve kanal analizi",
      "Yazılı aksiyon planı",
      "Ölçüm metrikleri önerileri",
    ],
    packages: tiers(1000, 60),
  },
  {
    slug: "meta-reklamlari-kurulum-danismanligi",
    title: "Meta Reklamları Kurulum Danışmanlığı",
    category: "danismanlik",
    expertSlug: "elif-koc",
    summary:
      "Meta reklam hesabının doğru yapılandırılması ve ilk kampanyaların kurulumu için uygulamalı danışmanlık.",
    description: [
      "Reklam hesabı yapısı, hedef kitle seçimi, kampanya bütçesi ve dönüşüm takibi gibi temel konuları işletmenin hedeflerine göre ele alıyoruz.",
      "Görüşme sırasında ekran paylaşımıyla reklam hesabının yapılandırılmasına birlikte bakıyor, sık yapılan hatalardan kaçınman için pratik öneriler paylaşıyorum.",
    ],
    durationMin: 90,
    format: "Online",
    price: 1400,
    rating: 4.8,
    reviewCount: 18,
    includes: [
      "90 dakikalık uygulamalı görüşme",
      "Reklam hesabı yapılandırma kontrolü",
      "Kampanya kurulum önerileri",
      "Dönüşüm takibi kurulum rehberi",
    ],
    packages: tiers(1400, 90),
  },
  {
    slug: "logo-tasarimi",
    title: "Logo Tasarımı Danışmanlığı",
    category: "tasarim",
    expertSlug: "mert-aydin",
    summary:
      "Markan için sade, akılda kalıcı ve işlevsel bir logo sürecini birlikte kurguladığımız birebir tasarım görüşmesi.",
    description: [
      "Görüşmede markanı, hedef kitleni ve beklentilerini dinliyoruz. Renk, tipografi ve sembol seçimlerinde marka kimliğine uygun yönü belirliyoruz.",
      "Seans sonunda logo sürecinde izleyeceğin adımlar ve tasarım kararlarını değerlendirebileceğin bir kontrol listesi paylaşıyorum.",
    ],
    durationMin: 90,
    format: "Online",
    price: 1800,
    rating: 4.7,
    reviewCount: 17,
    popular: true,
    includes: [
      "90 dakikalık birebir görüşme",
      "Marka ve hedef kitle analizi",
      "Renk ve tipografi yönlendirmesi",
      "Logo kontrol listesi",
    ],
    packages: tiers(1800, 90),
  },
  {
    slug: "sosyal-medya-tasarim-danismanligi",
    title: "Sosyal Medya Tasarım Danışmanlığı",
    category: "tasarim",
    expertSlug: "mert-aydin",
    summary:
      "Sosyal medya hesapların için tutarlı bir görsel dil ve şablon sistemi kurmak üzerine birebir danışmanlık.",
    description: [
      "Hesabının mevcut görünümünü birlikte inceliyor, markanla uyumlu bir renk paleti ve tipografi düzeni belirliyoruz.",
      "Tekrar kullanabileceğin şablon yaklaşımları ve paylaşım düzenine dair pratik öneriler paylaşıyorum.",
    ],
    durationMin: 60,
    format: "Online",
    price: 700,
    rating: 4.7,
    reviewCount: 14,
    includes: [
      "60 dakikalık birebir görüşme",
      "Hesap görsel analizi",
      "Renk ve tipografi önerileri",
      "Şablon düzeni rehberi",
    ],
    packages: tiers(700, 60),
  },
  {
    slug: "ispanyolca-baslangic-dersi",
    title: "İspanyolca Başlangıç Dersi",
    category: "yabanci-dil",
    expertSlug: "ozan-tunc",
    summary:
      "İspanyolcaya sıfırdan başlamak isteyenler için günlük konuşma öncelikli, keyifli birebir ders.",
    description: [
      "Dersler selamlama, tanışma, günlük ifadeler ve temel dil bilgisiyle başlar. Kısa diyaloglarla konuşma pratiği yaparak öğrendiklerini hemen kullanırsın.",
      "Ders hızı öğrenme tempona göre ayarlanır. Kısa hikâyeler ve şarkılarla kelime dağarcığını doğal biçimde genişletiyoruz.",
    ],
    durationMin: 50,
    format: "Online",
    price: 350,
    rating: 4.6,
    reviewCount: 19,
    popular: true,
    includes: [
      "50 dakikalık birebir ders",
      "Seviye değerlendirmesi",
      "Konuşma odaklı ders planı",
      "Kelime ve telaffuz notları",
    ],
    packages: tiers(350, 50),
  },
  {
    slug: "ispanyolca-konusma-pratigi",
    title: "İspanyolca Konuşma Pratiği",
    category: "yabanci-dil",
    expertSlug: "ozan-tunc",
    summary:
      "Temel İspanyolca bilgin varsa akıcılığını artırmak için günlük konular üzerinden konuşma pratiği.",
    description: [
      "Bu ders, temel seviyede İspanyolcası olan öğrencilerin konuşma akıcılığını geliştirmesine odaklanır. Günlük hayattan konular ve rol yapma senaryoları kullanıyoruz.",
      "Konuşma sırasında telaffuz ve dil bilgisi hatalarını nazikçe düzeltiyor, her derste yeni ifadeler ve deyimler öğreniyoruz.",
    ],
    durationMin: 50,
    format: "Online",
    price: 400,
    rating: 4.7,
    reviewCount: 9,
    includes: [
      "50 dakikalık birebir pratik",
      "Konuşma konuları ve senaryolar",
      "Telaffuz geri bildirimi",
      "Ders sonrası ifade listesi",
    ],
    packages: tiers(400, 50),
  },
  {
    slug: "mobil-uygulama-mentorlugu",
    title: "Mobil Uygulama Geliştirme Mentorluğu",
    category: "yazilim",
    expertSlug: "sinem-aksoy",
    summary:
      "React Native veya Flutter ile mobil uygulama geliştirenlere mimari, performans ve kariyer odaklı birebir mentorluk.",
    description: [
      "Mentorluk seansları projenin veya kariyer hedefinin üzerine kurulur. Mimari kararlar, durum yönetimi ve performans konularını birlikte değerlendiriyoruz.",
      "Mobil geliştirici olarak iş bulma sürecinde portfolyo ve mülakat hazırlığına dair pratik öneriler de paylaşıyorum.",
    ],
    durationMin: 60,
    format: "Online",
    price: 1100,
    rating: 4.8,
    reviewCount: 25,
    popular: true,
    includes: [
      "60 dakikalık birebir görüşme",
      "Proje ve hedef değerlendirmesi",
      "Mimari ve performans önerileri",
      "Kariyer ve portfolyo yönlendirmesi",
    ],
    packages: tiers(1100, 60),
  },
  {
    slug: "flutter-kod-incelemesi",
    title: "Flutter Kod İncelemesi",
    category: "yazilim",
    expertSlug: "sinem-aksoy",
    summary:
      "Flutter projenin kod kalitesi, mimarisi ve performansı üzerine uygulamalı geri bildirim seansı.",
    description: [
      "Seans öncesinde projenin ilgili bölümlerini inceliyorum. Görüşmede widget yapısı, durum yönetimi ve test edilebilirlik açısından kodu birlikte değerlendiriyoruz.",
      "Önceliklendirilmiş iyileştirme listesi ve örnek yaklaşımlarla projeni daha sürdürülebilir hale getirmene yardımcı oluyorum.",
    ],
    durationMin: 60,
    format: "Online",
    price: 900,
    rating: 4.8,
    reviewCount: 13,
    includes: [
      "60 dakikalık birebir inceleme",
      "Kod ve mimari analizi",
      "Performans önerileri",
      "Önceliklendirilmiş iyileştirme listesi",
    ],
    packages: tiers(900, 60),
  },
];

const serviceMap = new Map(services.map((service) => [service.slug, service]));

export function getService(slug: string): Service | undefined {
  return serviceMap.get(slug);
}

export function getServicesByExpert(expertSlug: string): Service[] {
  return services.filter((service) => service.expertSlug === expertSlug);
}

export function getStartingPrice(expertSlug: string): number {
  const list = getServicesByExpert(expertSlug);
  if (list.length === 0) return 0;
  return Math.min(...list.map((service) => service.price));
}

export function getPopularServices(): Service[] {
  return services.filter((service) => service.popular);
}
