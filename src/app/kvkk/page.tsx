import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, Info, ShieldCheck } from "lucide-react";
import { ConsentPreferencesLink } from "@/components/marketing/ConsentPreferencesLink";

export const metadata: Metadata = {
  title: "KVKK ve çerez politikası",
  description:
    "UZIO'da hangi çerezlerin kullanıldığı, isteğe bağlı analitik izinleri ve kişisel verilerin nasıl korunduğu hakkında bilgi.",
  alternates: {
    canonical: "/kvkk",
  },
};

const sections = [
  {
    title: "Zorunlu çerezler",
    body: "Sitenin temel işlevleri ve güvenliği için gereklidir; izin gerektirmez. Bu sürümde yalnızca çerez tercihini ve admin oturumunu hatırlamak için kullanılır.",
  },
  {
    title: "İsteğe bağlı analitik çerezler",
    body: "Yalnızca “Analitiği kabul et” dediğinde etkinleşir. Sayfa görüntüleme, hizmet görüntüleme, rezervasyon başlatma gibi olayları ve kampanya kaynağı (UTM) bilgisini anonim bir ziyaretçi kimliğiyle kaydeder. Bu izni dilediğin zaman geri çekebilirsin.",
  },
  {
    title: "Reklam ve izleme teknolojileri",
    body: "UZIO bu sürümde üçüncü taraf reklam pikseli, sosyal medya izleyicisi veya benzeri isteğe bağlı takip teknolojisi kullanmaz. Kullanılsa bile yalnızca açık onaydan sonra etkinleştirilirdi.",
  },
  {
    title: "Uzman doğrulama bilgileri (T.C. kimlik no ve belgeler)",
    body: "Uzman kaydında kimlik doğrulaması için T.C. kimlik numarası, mezuniyet bilgisi ve diploma/sertifika belgesi istenir. Bu bilgiler yalnızca doğrulama amacıyla kullanılır; profilde gösterilmez, üçüncü taraflarla paylaşılmaz ve analitik olaylarına dahil edilmez. Bu sürümde form prototiptir, hiçbir bilgi kaydedilmez.",
  },
  {
    title: "Hangi veriler toplanmaz?",
    body: "Analitik olaylarda ad, soyad, e-posta, telefon, IP adresi veya ödeme bilgisi saklanmaz. Ziyaretçi kimliği rastgele üretilir; seni gerçek kimliğinle ilişkilendirmez.",
  },
  {
    title: "Saklama ve ilişkilendirme süresi",
    body: "Kampanya ve referans bilgisi tarayıcında en fazla 30 gün tutulur. Sunucudaki geliştirme deposu en fazla son 5.000 olayı saklar.",
  },
];

export default function KvkkPage() {
  return (
    <main id="main-content" className="bg-white">
      <section className="border-b border-slate-100 bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="container-page py-12 sm:py-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-brand-800">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              Gizlilik
            </p>
            <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-brand-950 sm:text-4xl">
              KVKK ve çerez politikası
            </h1>
            <p className="mt-3 text-pretty text-[15px] leading-relaxed text-slate-600 sm:text-base">
              UZIO&apos;da gizliliğine saygı duyuyor, yalnızca gerekli verileri
              topluyor ve isteğe bağlı takip teknolojilerini yalnızca senin
              onayınla çalıştırıyoruz.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {sections.map((section) => (
            <article
              key={section.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
            >
              <h2 className="flex items-center gap-2 text-base font-semibold text-brand-950">
                <Cookie className="h-4 w-4 text-brand-700" aria-hidden="true" />
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {section.body}
              </p>
            </article>
          ))}
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Bu metin ilk sürüm prototipi için hazırlanmış sade bir
              bilgilendirmedir; hukuki danışmanlık yerine geçmez. Yayına
              geçmeden önce KVKK aydınlatma metni ve açık rıza süreçleri hukuk
              uzmanıyla birlikte kesinleştirilmelidir.
            </span>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 lg:sticky lg:top-28">
          <h2 className="text-sm font-semibold text-brand-950">Tercihlerin</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Çerez tercihlerini dilediğin zaman değiştirebilir veya iznini geri
            çekebilirsin. İzni geri çektiğinde tarayıcında saklanan kampanya
            bilgisi de silinir.
          </p>
          <div className="mt-4 text-sm font-medium text-brand-800">
            <ConsentPreferencesLink />
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Soruların için{" "}
            <Link href="/" className="underline underline-offset-2 hover:text-brand-900">
              ana sayfaya
            </Link>{" "}
            dönebilirsin.
          </p>
        </aside>
      </section>
    </main>
  );
}
