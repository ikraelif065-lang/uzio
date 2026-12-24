import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/forms/RegisterForm";

export const metadata: Metadata = {
  title: "Kayıt ol",
  description:
    "UZIO'ya müşteri olarak kaydol ve uzmanları keşfet ya da uzman olarak kendi dijital mağazanı aç.",
  alternates: {
    canonical: "/kayit",
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function RegisterWithRole({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const rolParam = Array.isArray(params.rol) ? params.rol[0] : params.rol;
  const initialRole = rolParam === "uzman" ? "expert" : "customer";
  return <RegisterForm initialRole={initialRole} />;
}

export default function KayitPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <AuthShell
      title="UZIO'ya katıl"
      description="Müşteri olarak hizmet keşfet ya da uzman olarak kendi dijital mağazanı aç."
      asideTitle="Senin için doğru başlangıç, birkaç dakika uzağında."
      asideText="Müşteriler uzmanları ve hizmetleri ücretsiz inceleyebilir. Uzmanlar ise sabit %10 komisyonla kendi mağazasını oluşturur."
      points={[
        "Müşteriler için keşif tamamen ücretsiz",
        "Uzmanlar için aylık ücret yok, sabit %10 komisyon",
        "Hizmetlerini tek seans veya çok seanslı paketlerle sun",
      ]}
    >
      <Suspense fallback={<RegisterForm />}>
        <RegisterWithRole searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
