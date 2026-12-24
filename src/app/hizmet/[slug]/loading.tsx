import { Skeleton } from "@/components/ui/Skeleton";

export default function HizmetLoading() {
  return (
    <main id="main-content">
      <div className="container-page py-8 lg:py-10">
        <Skeleton className="h-4 w-64" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-8">
            <div>
              <div className="flex gap-2">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-28 rounded-full" />
              </div>
              <Skeleton className="mt-4 h-10 w-full max-w-xl" />
              <Skeleton className="mt-3 h-4 w-full max-w-2xl" />
              <Skeleton className="mt-2.5 h-4 w-2/3 max-w-lg" />
              <Skeleton className="mt-5 h-4 w-72 max-w-full" />
            </div>
            <Skeleton className="h-80 w-full rounded-3xl" />
            <Skeleton className="h-56 w-full rounded-3xl" />
          </div>
          <Skeleton className="h-[560px] w-full rounded-3xl" />
        </div>
      </div>
      <span className="sr-only">Hizmet detayı yükleniyor…</span>
    </main>
  );
}
