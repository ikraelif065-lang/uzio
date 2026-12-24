import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton";

export default function UzmanProfileLoading() {
  return (
    <main id="main-content">
      <div className="container-page py-8 lg:py-10">
        <Skeleton className="h-4 w-64" />
        <div className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row">
              <Skeleton className="h-24 w-24 rounded-full sm:h-28 sm:w-28" />
              <div className="space-y-3">
                <Skeleton className="h-8 w-56 max-w-full" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-72 max-w-full" />
                <Skeleton className="h-4 w-52" />
                <div className="flex gap-2 pt-1">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              </div>
            </div>
            <Skeleton className="h-56 w-full rounded-2xl lg:w-64" />
          </div>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-8">
            <Skeleton className="h-64 w-full rounded-3xl" />
            <Skeleton className="h-72 w-full rounded-3xl" />
            <div className="grid gap-4 sm:grid-cols-2">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </div>
          <Skeleton className="h-[460px] w-full rounded-3xl" />
        </div>
      </div>
      <span className="sr-only">Uzman profili yükleniyor…</span>
    </main>
  );
}
