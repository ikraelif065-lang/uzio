import type { AvailabilityDay, Expert } from "@/lib/types";

function day(
  name: string,
  times: string[],
  booked: string[] = []
): AvailabilityDay {
  return {
    day: name,
    slots: times.map((time) => ({ time, available: !booked.includes(time) })),
  };
}

export const experts: Expert[] = [
  {
    slug: "selin-aydin",
    name: "Selin Aydın",
    title: "Klinik Psikolog",
    category: "danismanlik",
    location: "İstanbul",
    tone: "rose",
    rating: 4.9,
    reviewCount: 128,
    experienceYears: 8,
    verified: true,
    responseTime: "2 saat içinde",
    memberSince: "Ocak 2026",
    completedBookings: 640,
    shortBio:
      "Bireylerin kaygı, ilişkiler ve öz değer konularında daha dengeli bir yaşam kurmasına eşlik ediyorum.",
    bio: [
      "Klinik psikolog olarak 8 yıldır yetişkinlerle bireysel ve çift terapisi çalışıyorum. Danışanlarımın kendilerini güvenle ifade edebildiği, yargılanmadan dinlendiği bir alan oluşturmayı önemsiyorum.",
      "Seanslarımda bilişsel davranışçı yaklaşımı şema terapi teknikleriyle harmanlıyorum. İlk görüşmede ihtiyaçlarını birlikte netleştirir, sürecin nasıl ilerleyeceğine dair net bir yol haritası çıkarırız.",
    ],
    skills: ["Kaygı", "İlişki sorunları", "Öz değer", "Stres yönetimi"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "Klinik Psikolog",
        organization: "Özel danışma merkezi",
        period: "2021 – Günümüz",
        description:
          "Yetişkinlerle bireysel terapi ve çift terapisi yürütüyor, kurumsal stres yönetimi atölyeleri düzenliyorum.",
      },
      {
        role: "Psikolog",
        organization: "Üniversite psikolojik danışma birimi",
        period: "2018 – 2021",
        description:
          "Öğrencilere kaygı, sınav stresi ve ilişki sorunları konusunda bireysel danışmanlık verdim.",
      },
    ],
    education: [
      {
        school: "İstanbul Üniversitesi",
        degree: "Klinik Psikoloji, Yüksek Lisans",
        period: "2016 – 2018",
      },
      {
        school: "Boğaziçi Üniversitesi",
        degree: "Psikoloji, Lisans",
        period: "2012 – 2016",
      },
    ],
    availability: [
      day("Pazartesi", ["10:00", "11:00", "13:00", "14:00", "16:00"], ["13:00"]),
      day("Salı", ["11:00", "12:00", "15:00", "16:00", "17:00"]),
      day("Perşembe", ["10:00", "11:00", "14:00", "15:00"], ["11:00"]),
      day("Cumartesi", ["11:00", "12:00", "13:00"]),
    ],
  },
  {
    slug: "mehmet-yilmaz",
    name: "Mehmet Yılmaz",
    title: "Matematik Öğretmeni",
    category: "ozel-ders",
    location: "Ankara",
    tone: "navy",
    rating: 4.8,
    reviewCount: 96,
    experienceYears: 10,
    verified: true,
    responseTime: "1 saat içinde",
    memberSince: "Şubat 2026",
    completedBookings: 820,
    shortBio:
      "LGS ve YKS'ye hazırlanan öğrencilerle matematiği korkulan dersten keyif alınan bir derse dönüştürüyorum.",
    bio: [
      "10 yıldır ortaokul ve lise öğrencilerine matematik dersi veriyorum. Derslerimde ezberden çok konuyu neden-sonuç ilişkisiyle kavratmaya ve soru çözme refleksi kazandırmaya odaklanıyorum.",
      "Her öğrenci için seviye ve hedefe göre ayrı bir plan hazırlıyorum. Düzenli mini denemelerle gelişimi takip eder, velilere düzenli geri bildirim paylaşırım.",
    ],
    skills: ["LGS", "AYT", "TYT", "Problem çözme"],
    languages: ["Türkçe"],
    experience: [
      {
        role: "Matematik Öğretmeni",
        organization: "Özel eğitim kurumu",
        period: "2019 – Günümüz",
        description:
          "8 ve 12. sınıf gruplarında sınav hazırlık programları yürütüyorum.",
      },
      {
        role: "Matematik Öğretmeni",
        organization: "Devlet ortaokulu",
        period: "2016 – 2019",
        description: "7. ve 8. sınıf matematik derslerine girdim.",
      },
    ],
    education: [
      {
        school: "Gazi Üniversitesi",
        degree: "Matematik Öğretmenliği, Lisans",
        period: "2012 – 2016",
      },
    ],
    availability: [
      day("Pazartesi", ["16:00", "17:00", "18:00", "19:00"]),
      day("Çarşamba", ["16:00", "17:00", "18:00"], ["17:00"]),
      day("Cuma", ["15:00", "16:00", "18:00", "19:00"]),
      day("Pazar", ["11:00", "12:00", "14:00", "15:00"]),
    ],
  },
  {
    slug: "zeynep-kaya",
    name: "Zeynep Kaya",
    title: "İngilizce Eğitmeni",
    category: "yabanci-dil",
    location: "İzmir",
    tone: "emerald",
    rating: 4.9,
    reviewCount: 154,
    experienceYears: 7,
    verified: true,
    responseTime: "1 saat içinde",
    memberSince: "Ocak 2026",
    completedBookings: 910,
    shortBio:
      "Konuşma öncelikli derslerle İngilizceyi özgüvenle kullanmanı sağlıyorum. IELTS ve iş İngilizcesi odaklı çalışıyorum.",
    bio: [
      "7 yıldır yetişkinlere ve gençlere İngilizce eğitimi veriyorum. CELTA sertifikamla birebir derslerde öğrencinin konuşma süresini en üst seviyede tutan bir yaklaşım izliyorum.",
      "Derslerimi ilgi alanlarına göre planlıyor, gerçek hayat senaryoları ve güncel içeriklerle pratik yapıyoruz. IELTS hazırlığında hedef skora yönelik stratejiler paylaşıyorum.",
    ],
    skills: ["Konuşma pratiği", "IELTS", "İş İngilizcesi", "Dil bilgisi"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "İngilizce Eğitmeni",
        organization: "Dil okulu",
        period: "2021 – Günümüz",
        description:
          "Birebir dersler ve konuşma kulüpleri düzenliyorum.",
      },
      {
        role: "İngilizce Öğretmeni",
        organization: "Özel lise",
        period: "2019 – 2021",
        description: "Hazırlık sınıflarında konuşma ve yazma becerileri dersleri verdim.",
      },
    ],
    education: [
      {
        school: "Dokuz Eylül Üniversitesi",
        degree: "İngilizce Öğretmenliği, Lisans",
        period: "2015 – 2019",
      },
      {
        school: "Cambridge",
        degree: "CELTA Sertifikası",
        period: "2020",
      },
    ],
    availability: [
      day("Salı", ["10:00", "11:00", "19:00", "20:00"]),
      day("Perşembe", ["10:00", "11:00", "19:00", "20:00"], ["20:00"]),
      day("Cuma", ["14:00", "15:00", "19:00", "20:00"]),
      day("Pazar", ["13:00", "14:00", "15:00", "16:00"]),
    ],
  },
  {
    slug: "can-demir",
    name: "Can Demir",
    title: "Kıdemli Ürün Tasarımcısı",
    category: "tasarim",
    location: "İstanbul",
    tone: "violet",
    rating: 4.8,
    reviewCount: 73,
    experienceYears: 9,
    verified: true,
    responseTime: "3 saat içinde",
    memberSince: "Mart 2026",
    completedBookings: 410,
    shortBio:
      "Ürün ekiplerinde çalışan bir tasarımcı olarak UI/UX kariyerine yön vermek isteyenlere ve portfolyosunu güçlendirmek isteyenlere mentorluk yapıyorum.",
    bio: [
      "9 yıldır fintech ve SaaS ürünlerinde tasarımcı olarak çalışıyorum. Tasarım sistemleri, keşfedilebilirlik testleri ve ürün stratejisiyle uçtan uca tasarım süreçleri yürütüyorum.",
      "Mentorluk seanslarında gerçek bir vaka üzerinden ilerliyoruz: hedeflerini netleştiriyor, tasarım kararlarını savunma pratiği yapıyor ve portfolyonu işe alım uzmanlarının beklediği şekilde güçlendiriyoruz.",
    ],
    skills: ["UI/UX", "Figma", "Tasarım sistemi", "Portfolyo"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "Kıdemli Ürün Tasarımcısı",
        organization: "Fintech şirketi",
        period: "2022 – Günümüz",
        description:
          "Mobil uygulama tasarım ekibine liderlik ediyor, tasarım sistemini geliştiriyorum.",
      },
      {
        role: "Ürün Tasarımcısı",
        organization: "SaaS girişimi",
        period: "2017 – 2022",
        description: "B2B panel ve raporlama akışlarının tasarımını üstlendim.",
      },
    ],
    education: [
      {
        school: "Mimar Sinan Güzel Sanatlar Üniversitesi",
        degree: "Endüstri Ürünleri Tasarımı, Lisans",
        period: "2012 – 2016",
      },
    ],
    availability: [
      day("Pazartesi", ["19:00", "20:00", "21:00"]),
      day("Çarşamba", ["19:00", "20:00", "21:00"], ["20:00"]),
      day("Cumartesi", ["11:00", "12:00", "14:00", "15:00"]),
    ],
  },
  {
    slug: "emre-sahin",
    name: "Emre Şahin",
    title: "Kıdemli Yazılım Geliştirici",
    category: "yazilim",
    location: "İstanbul",
    tone: "sky",
    rating: 4.9,
    reviewCount: 88,
    experienceYears: 11,
    verified: true,
    responseTime: "2 saat içinde",
    memberSince: "Ocak 2026",
    completedBookings: 520,
    shortBio:
      "11 yıllık yazılım geliştirme deneyimiyle kariyer hedeflerine ulaşmak isteyen geliştiricilere birebir mentorluk ve mülakat hazırlığı sunuyorum.",
    bio: [
      "Frontend ve platform ekiplerinde kıdemli geliştirici olarak çalışıyorum. React, Next.js ve ölçeklenebilir web mimarileri konusunda derin deneyime sahibim.",
      "Mentorluk seanslarını senin kodun ve hedeflerin üzerine kuruyorum. Kod incelemesi, sistem tasarımı pratiği ve mülakat simülasyonlarıyla bir sonraki adımına hazırlanman için somut geri bildirim veriyorum.",
    ],
    skills: ["Next.js", "React", "Kariyer mentorluğu", "Sistem tasarımı"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "Kıdemli Yazılım Geliştirici",
        organization: "E-ticaret platformu",
        period: "2021 – Günümüz",
        description:
          "Mağaza vitrinlerinin performansından ve geliştirici deneyiminden sorumluyum.",
      },
      {
        role: "Yazılım Geliştirici",
        organization: "Teknoloji danışmanlığı",
        period: "2015 – 2021",
        description: "Kurumsal web uygulamaları geliştirdim.",
      },
    ],
    education: [
      {
        school: "İstanbul Teknik Üniversitesi",
        degree: "Bilgisayar Mühendisliği, Lisans",
        period: "2011 – 2015",
      },
    ],
    availability: [
      day("Salı", ["19:00", "20:00", "21:00"]),
      day("Perşembe", ["19:00", "20:00", "21:00"], ["19:00"]),
      day("Cumartesi", ["10:00", "11:00", "13:00", "14:00"]),
    ],
  },
  {
    slug: "burcu-celik",
    name: "Burcu Çelik",
    title: "Kariyer Koçu",
    category: "kariyer",
    location: "İzmir",
    tone: "amber",
    rating: 4.7,
    reviewCount: 61,
    experienceYears: 6,
    verified: true,
    responseTime: "4 saat içinde",
    memberSince: "Nisan 2026",
    completedBookings: 350,
    shortBio:
      "Kariyer geçişleri, CV ve mülakat hazırlığı konusunda genç profesyonellere ve yeni mezunlara yapılandırılmış koçluk sunuyorum.",
    bio: [
      "İnsan kaynakları alanında 6 yıllık işe alım deneyimimin ardından kariyer koçluğuna yöneldim. Farklı sektörlerdeki işe alım süreçlerini yakından tanıyorum.",
      "Seanslarımızda güçlü yanlarını netleştiriyor, hedef rolüne uygun bir yol haritası çıkarıyoruz. CV ve LinkedIn profilini işe alım uzmanının bakış açısıyla birlikte gözden geçiriyoruz.",
    ],
    skills: ["CV", "LinkedIn", "Mülakat", "Kariyer planı"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "Kariyer Koçu",
        organization: "Bağımsız",
        period: "2023 – Günümüz",
        description: "Bireysel kariyer koçluğu ve atölyeler düzenliyorum.",
      },
      {
        role: "İşe Alım Uzmanı",
        organization: "Teknoloji şirketi",
        period: "2020 – 2023",
        description: "Yazılım ve ürün ekipleri için işe alım süreçleri yürüttüm.",
      },
    ],
    education: [
      {
        school: "Ege Üniversitesi",
        degree: "Psikoloji, Lisans",
        period: "2015 – 2019",
      },
    ],
    availability: [
      day("Pazartesi", ["11:00", "13:00", "15:00", "17:00"]),
      day("Salı", ["11:00", "13:00", "15:00"], ["13:00"]),
      day("Perşembe", ["10:00", "11:00", "14:00", "16:00"]),
    ],
  },
  {
    slug: "ahmet-arslan",
    name: "Ahmet Arslan",
    title: "Sertifikalı Spor Eğitmeni",
    category: "spor",
    location: "İstanbul",
    tone: "emerald",
    rating: 4.8,
    reviewCount: 112,
    experienceYears: 8,
    verified: true,
    responseTime: "2 saat içinde",
    memberSince: "Şubat 2026",
    completedBookings: 760,
    shortBio:
      "Evde veya salonda, hedefine uygun antrenman programları ve birebir koçlukla sürdürülebilir bir spor rutini oluşturmana yardımcı oluyorum.",
    bio: [
      "8 yıldır fitness eğitmeni olarak çalışıyorum. Yeni başlayanlardan ileri seviyeye kadar farklı hedeflerle çalıştım; sakatlanmadan ve doğru formla hareket etmeyi önceliklendiriyorum.",
      "İlk görüşmede hedeflerini, hareket kısıtlarını ve günlük rutinini değerlendiriyoruz. Sana özel hazırlanan programda ilerlemeni düzenli olarak takip edip gerekli düzenlemeleri yapıyorum.",
    ],
    skills: ["Fitness", "Kas kazanımı", "Online antrenman", "Beslenme alışkanlıkları"],
    languages: ["Türkçe"],
    experience: [
      {
        role: "Spor Eğitmeni",
        organization: "Fitness merkezi",
        period: "2020 – Günümüz",
        description: "Birebir antrenman ve grup dersleri veriyorum.",
      },
      {
        role: "Yardımcı Antrenör",
        organization: "Spor kulübü",
        period: "2018 – 2020",
        description: "Genç sporcuların kuvvet programlarını hazırladım.",
      },
    ],
    education: [
      {
        school: "Marmara Üniversitesi",
        degree: "Beden Eğitimi ve Spor, Lisans",
        period: "2014 – 2018",
      },
    ],
    availability: [
      day("Pazartesi", ["08:00", "09:00", "18:00", "19:00", "20:00"]),
      day("Çarşamba", ["08:00", "09:00", "18:00", "19:00"], ["19:00"]),
      day("Cuma", ["08:00", "09:00", "18:00", "19:00", "20:00"]),
      day("Cumartesi", ["10:00", "11:00", "12:00"]),
    ],
  },
  {
    slug: "deniz-ozturk",
    name: "Deniz Öztürk",
    title: "Piyano Eğitmeni",
    category: "muzik",
    location: "Ankara",
    tone: "violet",
    rating: 5,
    reviewCount: 47,
    experienceYears: 12,
    verified: true,
    responseTime: "3 saat içinde",
    memberSince: "Mayıs 2026",
    completedBookings: 480,
    shortBio:
      "12 yıllık deneyimle her yaştan öğrenciye piyano ve müzik teorisi dersi veriyorum. Sabırlı, kişiye özel ve keyifli bir ders anlayışım var.",
    bio: [
      "Konservatuvar mezunuyum ve 12 yıldır özel piyano dersleri veriyorum. Çocuklarla olduğu kadar yetişkinlerin de sıfırdan piyano öğrenmesine eşlik ediyorum.",
      "Derslerimde nota okuma, kulak eğitimi ve tekniği birlikte geliştiriyorum. Sevdiğin parçalar üzerinden ilerleyerek öğrenmeyi motive edici kılıyorum.",
    ],
    skills: ["Piyano", "Müzik teorisi", "Kulak eğitimi", "Başlangıç seviyesi"],
    languages: ["Türkçe"],
    experience: [
      {
        role: "Piyano Eğitmeni",
        organization: "Özel müzik okulu",
        period: "2016 – Günümüz",
        description: "Birebir piyano dersleri veriyor, öğrenci konserleri düzenliyorum.",
      },
      {
        role: "Eşlik Piyanisti",
        organization: "Devlet Konservatuvarı",
        period: "2014 – 2016",
        description: "Sınav ve resitallerde eşlik görevleri üstlendim.",
      },
    ],
    education: [
      {
        school: "Hacettepe Üniversitesi Ankara Devlet Konservatuvarı",
        degree: "Piyano, Lisans",
        period: "2010 – 2014",
      },
    ],
    availability: [
      day("Salı", ["15:00", "16:00", "17:00", "18:00"]),
      day("Perşembe", ["15:00", "16:00", "17:00", "18:00"], ["17:00"]),
      day("Cumartesi", ["10:00", "11:00", "12:00", "13:00"]),
    ],
  },
  {
    slug: "elif-koc",
    name: "Elif Koç",
    title: "Dijital Pazarlama Danışmanı",
    category: "danismanlik",
    location: "İstanbul",
    tone: "sky",
    rating: 4.8,
    reviewCount: 54,
    experienceYears: 9,
    verified: true,
    responseTime: "4 saat içinde",
    memberSince: "Mart 2026",
    completedBookings: 310,
    shortBio:
      "Küçük ve orta ölçekli işletmelerin dijital pazarlama stratejisini kurmasına, reklam bütçelerini verimli kullanmasına yardımcı oluyorum.",
    bio: [
      "9 yıldır performans pazarlaması ve büyüme alanında çalışıyorum. E-ticaret ve hizmet işletmelerinde Meta ve Google reklamlarını yönettim.",
      "Danışmanlık görüşmelerimizde mevcut durumunu ve hedeflerini dinliyor, ölçülebilir bir yol haritası çıkarıyoruz. Reklam hesabı yapılandırması ve raporlama konusunda uygulamalı yönlendirme veriyorum.",
    ],
    skills: ["Meta reklamları", "Google Ads", "İçerik stratejisi", "Analytics"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "Dijital Pazarlama Danışmanı",
        organization: "Bağımsız",
        period: "2022 – Günümüz",
        description: "KOBİ'lere strateji ve kampanya yönetimi danışmanlığı veriyorum.",
      },
      {
        role: "Performans Pazarlama Uzmanı",
        organization: "E-ticaret girişimi",
        period: "2017 – 2022",
        description: "Reklam bütçesinin planlanması ve optimizasyonundan sorumluydum.",
      },
    ],
    education: [
      {
        school: "Boğaziçi Üniversitesi",
        degree: "İşletme, Lisans",
        period: "2013 – 2017",
      },
    ],
    availability: [
      day("Pazartesi", ["10:00", "11:00", "14:00", "15:00"]),
      day("Çarşamba", ["10:00", "11:00", "14:00", "15:00"], ["14:00"]),
      day("Cuma", ["10:00", "11:00", "13:00"]),
    ],
  },
  {
    slug: "mert-aydin",
    name: "Mert Aydın",
    title: "Grafik Tasarımcı",
    category: "tasarim",
    location: "İzmir",
    tone: "amber",
    rating: 4.7,
    reviewCount: 39,
    experienceYears: 5,
    verified: true,
    responseTime: "5 saat içinde",
    memberSince: "Haziran 2026",
    completedBookings: 190,
    shortBio:
      "Marka kimliği, logo ve sosyal medya tasarımları üzerine çalışan bir grafik tasarımcıyım. Küçük işletmelerin görsel dilini güçlendiriyorum.",
    bio: [
      "5 yıldır serbest grafik tasarımcı olarak kafe, butik ve kişisel markalar için kimlik tasarımı yapıyorum. Sade, akılda kalıcı ve işlevsel tasarımlar üretmeyi seviyorum.",
      "Görüşmelerimizde markanı, hedef kitleni ve beklentilerini dinliyoruz. Derslerde tipografi, renk ve düzen kararlarını birlikte değerlendirerek tasarım sürecine dair pratik bilgiler paylaşıyorum.",
    ],
    skills: ["Logo", "Marka kimliği", "Sosyal medya tasarımı", "Tipografi"],
    languages: ["Türkçe"],
    experience: [
      {
        role: "Grafik Tasarımcı",
        organization: "Bağımsız",
        period: "2021 – Günümüz",
        description: "Marka kimliği ve sosyal medya tasarım projeleri yürütüyorum.",
      },
      {
        role: "Tasarım Stajyeri",
        organization: "Reklam ajansı",
        period: "2020 – 2021",
        description: "Kampanya görselleri ve basılı materyal tasarımına destek verdim.",
      },
    ],
    education: [
      {
        school: "Dokuz Eylül Üniversitesi",
        degree: "Grafik Tasarım, Lisans",
        period: "2016 – 2020",
      },
    ],
    availability: [
      day("Salı", ["10:00", "11:00", "14:00", "15:00"]),
      day("Perşembe", ["10:00", "11:00", "14:00", "15:00"], ["15:00"]),
      day("Cumartesi", ["11:00", "12:00", "13:00"]),
    ],
  },
  {
    slug: "ozan-tunc",
    name: "Ozan Tunç",
    title: "İspanyolca Eğitmeni",
    category: "yabanci-dil",
    location: "İstanbul",
    tone: "rose",
    rating: 4.6,
    reviewCount: 28,
    experienceYears: 4,
    verified: true,
    responseTime: "6 saat içinde",
    memberSince: "Ağustos 2026",
    completedBookings: 140,
    shortBio:
      "İspanyolcayı sıfırdan, günlük konuşma öncelikli ve keyifli bir yöntemle öğretiyorum. DELE hazırlığında da destek veriyorum.",
    bio: [
      "İspanyol dili ve edebiyatı mezunuyum, bir dönem Madrid'de yaşadım. 4 yıldır yetişkinlere başlangıç ve orta seviye İspanyolca dersleri veriyorum.",
      "Derslerimde bol konuşma pratiği yapıyor, kısa hikâyeler ve şarkılarla kelime dağarcığını doğal yollarla genişletiyoruz.",
    ],
    skills: ["İspanyolca", "Konuşma pratiği", "DELE", "Başlangıç seviyesi"],
    languages: ["Türkçe", "İspanyolca", "İngilizce"],
    experience: [
      {
        role: "İspanyolca Eğitmeni",
        organization: "Dil kursu",
        period: "2022 – Günümüz",
        description: "Başlangıç ve orta seviye birebir dersler veriyorum.",
      },
    ],
    education: [
      {
        school: "İstanbul Üniversitesi",
        degree: "İspanyol Dili ve Edebiyatı, Lisans",
        period: "2017 – 2021",
      },
    ],
    availability: [
      day("Pazartesi", ["18:00", "19:00", "20:00"]),
      day("Çarşamba", ["18:00", "19:00", "20:00"], ["19:00"]),
      day("Cumartesi", ["11:00", "12:00", "14:00"]),
    ],
  },
  {
    slug: "sinem-aksoy",
    name: "Sinem Aksoy",
    title: "Mobil Uygulama Geliştirici",
    category: "yazilim",
    location: "Ankara",
    tone: "navy",
    rating: 4.8,
    reviewCount: 42,
    experienceYears: 7,
    verified: true,
    responseTime: "3 saat içinde",
    memberSince: "Nisan 2026",
    completedBookings: 230,
    shortBio:
      "React Native ve Flutter ile mobil uygulama geliştiren bir mühendisim. Mobil kariyere yönelmek isteyenlere mentorluk ve kod incelemesi yapıyorum.",
    bio: [
      "7 yıldır mobil uygulama geliştiriyorum. Yayına alınmış tüketici uygulamalarında mimari, performans ve yayın süreçlerinde deneyim kazandım.",
      "Mentorluk seanslarında projenin mimarisini birlikte değerlendiriyor, kod kalitesini ve geliştirici deneyimini artıracak somut öneriler paylaşıyorum.",
    ],
    skills: ["React Native", "Flutter", "Mobil mimari", "Kod incelemesi"],
    languages: ["Türkçe", "İngilizce"],
    experience: [
      {
        role: "Kıdemli Mobil Geliştirici",
        organization: "Mobil uygulama şirketi",
        period: "2021 – Günümüz",
        description: "Çapraz platform mobil uygulamaların geliştirilmesine liderlik ediyorum.",
      },
      {
        role: "Mobil Geliştirici",
        organization: "Girişim",
        period: "2018 – 2021",
        description: "İlk mobil ürünün sıfırdan geliştirilmesinde yer aldım.",
      },
    ],
    education: [
      {
        school: "Orta Doğu Teknik Üniversitesi",
        degree: "Bilgisayar Mühendisliği, Lisans",
        period: "2014 – 2018",
      },
    ],
    availability: [
      day("Salı", ["18:00", "19:00", "20:00", "21:00"]),
      day("Perşembe", ["18:00", "19:00", "20:00"], ["20:00"]),
      day("Pazar", ["11:00", "12:00", "14:00", "15:00"]),
    ],
  },
];

const expertMap = new Map(experts.map((expert) => [expert.slug, expert]));

export function getExpert(slug: string): Expert | undefined {
  return expertMap.get(slug);
}

const expertSlugSet = new Set(experts.map((expert) => expert.slug));

/** Uzman profil fotoğrafının yolu; örnek fotoğrafı olmayan uzmanlar için undefined. */
export function getExpertPhoto(slug: string): string | undefined {
  return expertSlugSet.has(slug) ? `/experts/${slug}.jpg` : undefined;
}

export function hasMockExpert(slug: string): boolean {
  return expertSlugSet.has(slug);
}

export function getExpertsByCategory(category: string): Expert[] {
  return experts.filter((expert) => expert.category === category);
}
