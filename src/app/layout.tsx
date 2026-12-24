import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ConsentBanner } from "@/components/marketing/ConsentBanner";
import { MarketingTracker } from "@/components/marketing/MarketingTracker";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "UZIO — Aradığın uzman, tek tık uzağında.",
    template: "%s | UZIO",
  },
  description:
    "Psikologlardan özel öğretmenlere, tasarımcılardan spor eğitmenlerine kadar uzmanları keşfet, hizmetlerini incele ve randevuna hazırlan. UZIO hizmet pazaryeri.",
  keywords: [
    "UZIO",
    "hizmet pazaryeri",
    "uzman bul",
    "online randevu",
    "özel ders",
    "psikolog",
    "yabancı dil eğitimi",
    "freelance tasarımcı",
    "danışmanlık",
  ],
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: SITE_NAME,
    title: "UZIO — Aradığın uzman, tek tık uzağında.",
    description:
      "İhtiyacına uygun uzmanları keşfet, hizmetlerini incele ve hemen randevunu oluştur.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "UZIO — Aradığın uzman, tek tık uzağında.",
    description:
      "İhtiyacına uygun uzmanları keşfet, hizmetlerini incele ve hemen randevunu oluştur.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0f2138",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className={`${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only z-[100] rounded-xl bg-brand-900 px-4 py-2.5 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          İçeriğe geç
        </a>
        <Suspense fallback={null}>
          <MarketingTracker />
        </Suspense>
        <Navbar />
        {children}
        <Footer />
        <ConsentBanner />
      </body>
    </html>
  );
}
