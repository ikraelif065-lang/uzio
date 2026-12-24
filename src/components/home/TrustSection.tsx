import { BadgeCheck, BadgePercent, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const items = [
  {
    icon: BadgeCheck,
    title: "Doğrulanmış profiller",
    description:
      "Uzmanlar deneyim, eğitim ve uzmanlık bilgilerini şeffaf profillerinde paylaşır.",
  },
  {
    icon: SlidersHorizontal,
    title: "Kolay karşılaştırma",
    description:
      "Kategori, fiyat ve puan filtreleriyle sana en uygun uzmanı dakikalar içinde bul.",
  },
  {
    icon: BadgePercent,
    title: "Sabit %10 komisyon",
    description:
      "Uzmanlar için tek ve şeffaf gelir modeli: gerçekleşen satış üzerinden %10 komisyon.",
  },
  {
    icon: ShieldCheck,
    title: "Güvenli altyapı hazırlığı",
    description:
      "Ödeme ve randevu altyapısı güvenli biçimde yayına alınmak üzere geliştiriliyor.",
  },
];

export function TrustSection() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="guven-baslik">
      <div className="container-page">
        <SectionHeading
          eyebrow="Güven"
          title="Neden UZIO?"
          description="Doğru uzmanı bulmayı kolaylaştırırken hem müşteriler hem uzmanlar için şeffaf bir deneyim tasarlıyoruz."
          align="center"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-800">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-brand-950">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
