import type { Category, CategorySlug } from "@/lib/types";

export const categories: Category[] = [
  {
    slug: "ozel-ders",
    name: "Özel ders",
    icon: "graduation",
    shortDescription: "Matematik, fen ve sınav hazırlığı",
    description:
      "Okul desteğinden LGS ve YKS hazırlığına kadar birebir derslerle hedeflerine ulaş.",
  },
  {
    slug: "yabanci-dil",
    name: "Yabancı dil",
    icon: "languages",
    shortDescription: "İngilizce, İspanyolca ve daha fazlası",
    description:
      "Konuşma pratiği, sınav hazırlığı ve iş İngilizcesi için deneyimli eğitmenler.",
  },
  {
    slug: "tasarim",
    name: "Tasarım",
    icon: "palette",
    shortDescription: "UI/UX, grafik ve marka kimliği",
    description:
      "Ürün arayüzünden marka kimliğine, fikrini profesyonel tasarımcılarla hayata geçir.",
  },
  {
    slug: "yazilim",
    name: "Yazılım",
    icon: "code",
    shortDescription: "Kod incelemesi, mentorluk, mülakat",
    description:
      "Kariyerine yön vermek veya projeni geliştirmek için deneyimli geliştiricilerden destek al.",
  },
  {
    slug: "kariyer",
    name: "Kariyer",
    icon: "briefcase",
    shortDescription: "Koçluk, CV ve mülakat hazırlığı",
    description:
      "Kariyer hedeflerini netleştir, başvurularını güçlendir ve mülakatlara güvenle hazırlan.",
  },
  {
    slug: "spor",
    name: "Spor",
    icon: "dumbbell",
    shortDescription: "Fitness koçluğu ve antrenman",
    description:
      "Sana özel antrenman planları ve birebir koçlukla daha güçlü bir rutin kur.",
  },
  {
    slug: "muzik",
    name: "Müzik",
    icon: "music",
    shortDescription: "Piyano, gitar ve müzik teorisi",
    description:
      "Enstrüman öğrenmek veya tekniğini geliştirmek için sabırlı ve deneyimli eğitmenler.",
  },
  {
    slug: "danismanlik",
    name: "Danışmanlık",
    icon: "message",
    shortDescription: "Psikoloji, pazarlama ve strateji",
    description:
      "Psikolojik destekten dijital pazarlamaya, ihtiyacın olan alanda uzman görüşü al.",
  },
];

const categoryMap = Object.fromEntries(
  categories.map((category) => [category.slug, category])
) as Record<CategorySlug, Category>;

export function getCategory(slug: CategorySlug): Category {
  return categoryMap[slug];
}
