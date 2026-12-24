import { CalendarCheck, Info, MousePointerClick, Search } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Uzmanı keşfet",
    description:
      "Kategori, fiyat ve puan filtreleriyle sana en uygun uzmanları bul, profillerini ve deneyimlerini incele.",
  },
  {
    number: "02",
    icon: MousePointerClick,
    title: "Hizmeti incele",
    description:
      "Hizmet açıklamalarını, süreleri ve tek seans ya da paket fiyatlarını karşılaştır.",
  },
  {
    number: "03",
    icon: CalendarCheck,
    title: "Randevunu oluştur",
    description:
      "Uzmanın müsaitlik takviminden sana uygun saati seç. Ödeme ve randevu altyapısı çok yakında aktif olacak.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="nasil-calisir"
      className="border-y border-slate-100 bg-slate-50/70 py-16 sm:py-20"
      aria-labelledby="nasil-calisir-baslik"
    >
      <div className="container-page">
        <SectionHeading
          eyebrow="Nasıl çalışır?"
          title="Üç adımda doğru uzmana ulaş"
          description="UZIO'da uzman bulmak ve hizmetleri karşılaştırmak zahmetsizdir."
          align="center"
        />
        <ol className="relative grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.number}
              className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-800">
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span
                  className="text-3xl font-semibold tracking-tight text-slate-200"
                  aria-hidden="true"
                >
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-brand-950">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-8 flex max-w-2xl items-start justify-center gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-4 py-3 text-center text-xs leading-relaxed text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Not:</strong> Bu ilk sürümde
            ödeme ve randevu altyapısı henüz yayında değil. Şu an uzmanları
            keşfedebilir, profilleri ve hizmetleri inceleyebilirsin.
          </span>
        </p>
      </div>
    </section>
  );
}
