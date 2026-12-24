import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { ConsentPreferencesLink } from "@/components/marketing/ConsentPreferencesLink";
import { categories } from "@/lib/data/categories";

const exploreLinks = [
  { href: "/uzmanlar", label: "Uzmanları keşfet" },
  { href: "/kategoriler", label: "Kategoriler" },
  { href: "/#populer-hizmetler", label: "Popüler hizmetler" },
  { href: "/#nasil-calisir", label: "Nasıl çalışır?" },
  { href: "/#sss", label: "Sıkça sorulan sorular" },
];

const accountLinks = [
  { href: "/giris", label: "Giriş yap" },
  { href: "/kayit", label: "Kayıt ol" },
  { href: "/panelim", label: "Müşteri paneli" },
  { href: "/uzman-paneli", label: "Uzman paneli" },
];

/* Static year keeps the footer prerenderable under Cache Components. */
const COPYRIGHT_YEAR = 2026;

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50/70">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Psikologlardan özel öğretmenlere, tasarımcılardan spor
              eğitmenlerine kadar uzmanların kendi dijital mağazasını açtığı
              hizmet pazaryeri.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
              İlk sürüm · Ödeme altyapısı yakında
            </p>
          </div>

          <nav aria-labelledby="footer-explore">
            <h2
              id="footer-explore"
              className="text-sm font-semibold text-brand-950"
            >
              Keşfet
            </h2>
            <ul className="mt-4 space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-categories">
            <h2
              id="footer-categories"
              className="text-sm font-semibold text-brand-950"
            >
              Kategoriler
            </h2>
            <ul className="mt-4 space-y-2.5">
              {categories.slice(0, 6).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/uzmanlar?kategori=${category.slug}`}
                    className="text-sm text-slate-600 transition-colors hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-account">
            <h2
              id="footer-account"
              className="text-sm font-semibold text-brand-950"
            >
              Hesap &amp; Uzmanlar
            </h2>
            <ul className="mt-4 space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/uzman-ol"
                  className="text-sm font-medium text-accent-700 transition-colors hover:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
                >
                  Uzman ol →
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/pazarlama"
                  className="text-sm text-slate-600 transition-colors hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded"
                >
                  Yönetim paneli
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {COPYRIGHT_YEAR} UZIO. Tüm hakları saklıdır.</p>
          <div className="flex flex-col gap-1.5 sm:items-end">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link
                href="/kvkk"
                className="rounded transition-colors hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                KVKK ve çerez politikası
              </Link>
              <ConsentPreferencesLink />
            </div>
            <p className="max-w-xl sm:text-right">
              Bu bir ilk sürüm prototipidir; uzman, hizmet ve panel verileri
              örnektir. Ödeme ve randevu altyapısı henüz aktif değildir.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
