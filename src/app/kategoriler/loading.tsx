import { Skeleton } from "@/components/ui/Skeleton";

export default function KategorilerLoading() {
  return (
    <main id="main-content">
      <div className="border-b border-slate-100 bg-gradient-to-b from-brand-50 to-white">
        <div className="container-page py-12 sm:py-16">
          <Skeleton className="h-7 w-36 rounded-full" />
          <Skeleton className="mt-5 h-10 w-full max-w-xl" />
          <Skeleton className="mt-4 h-4 w-full max-w-lg" />
          <Skeleton className="mt-2.5 h-4 w-2/3 max-w-md" />
        </div>
      </div>
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-52 w-full rounded-2xl" />
          ))}
        </div>
      </div>
      <span className="sr-only">Kategoriler yükleniyor…</span>
    </main>
  );
}
