import { ArrowLeft, Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex flex-1 items-center bg-gradient-to-b from-brand-50 via-white to-white"
    >
      <div className="container-page py-20 text-center sm:py-28">
        <p
          className="text-7xl font-semibold tracking-tight text-brand-100 sm:text-8xl"
          aria-hidden="true"
        >
          404
        </p>
        <h1 className="-mt-4 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">
          Aradığın sayfa bulunamadı
        </h1>
        <p className="mx-auto mt-3 max-w-md text-pretty text-[15px] leading-relaxed text-slate-600">
          Sayfa kaldırılmış, adı değişmiş ya da hiç var olmamış olabilir. Ana
          sayfaya dönüp uzmanları keşfetmeye başlayabilirsin.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="md">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Ana sayfaya dön
          </ButtonLink>
          <ButtonLink href="/uzmanlar" variant="outline" size="md">
            <Compass className="h-4 w-4" aria-hidden="true" />
            Uzmanları keşfet
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
