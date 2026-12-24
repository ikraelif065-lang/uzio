import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Giriş yap",
  description:
    "UZIO hesabına giriş yap; randevularını, paketlerini ve favori uzmanlarını tek yerden yönet.",
  alternates: {
    canonical: "/giris",
  },
};

export default function GirisPage() {
  return (
    <AuthShell
      title="Tekrar hoş geldin"
      description="Hesabına giriş yap ve kaldığın yerden devam et."
      asideTitle="Uzmanlar, randevuların ve favorilerin tek yerde."
      asideText="UZIO hesabınla uzmanları keşfedebilir, paketlerini takip edebilir ve yeni hizmetlere göz atabilirsin."
      points={[
        "Randevularını ve paketlerini tek panelden takip et",
        "Favori uzmanlarını kaydet, dilediğin zaman incele",
        "Kategori, fiyat ve puan filtreleriyle hızlıca karşılaştır",
      ]}
    >
      <LoginForm />
    </AuthShell>
  );
}
