import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton";

export default function UzmanlarLoading() {
  return (
    <main id="main-content">
      <div className="border-b border-slate-100 bg-gradient-to-b from-brand-50 to-white">
        <div className="container-page py-10 sm:py-12">
          <Skeleton className="h-7 w-36 rounded-full" />
          <Skeleton className="mt-4 h-10 w-full max-w-md" />
          <Skeleton className="mt-4 h-4 w-full max-w-xl" />
        </div>
      </div>
      <div className="container-page py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="hidden lg:block">
            <Skeleton className="h-[520px] w-full rounded-2xl" />
          </div>
          <div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Skeleton className="h-12 flex-1 rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl sm:w-44" />
            </div>
            <Skeleton className="mt-5 h-4 w-32" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">Uzmanlar yükleniyor…</span>
    </main>
  );
}
