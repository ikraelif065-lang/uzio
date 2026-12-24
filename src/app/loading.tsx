import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <main id="main-content">
      <div className="container-page grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <Skeleton className="h-7 w-52 rounded-full" />
          <div className="mt-6 space-y-3">
            <Skeleton className="h-11 w-full max-w-lg" />
            <Skeleton className="h-11 w-4/5 max-w-md" />
          </div>
          <div className="mt-7 space-y-2.5">
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-2/3 max-w-md" />
          </div>
          <Skeleton className="mt-7 h-16 w-full max-w-xl rounded-2xl" />
          <div className="mt-4 flex flex-wrap gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[460px]">
          <Skeleton className="h-[420px] w-full rounded-[2rem]" />
        </div>
      </div>
      <div className="border-t border-slate-100 py-16">
        <div className="container-page">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-8 w-64 max-w-full" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-40 w-full rounded-2xl" />
            ))}
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only">Sayfa yükleniyor…</span>
    </main>
  );
}
