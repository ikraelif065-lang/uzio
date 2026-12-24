import { Skeleton } from "@/components/ui/Skeleton";

export function PanelSkeleton({ label }: { label: string }) {
  return (
    <main id="main-content" className="flex-1 bg-slate-50/60">
      <div className="container-page py-8 lg:py-10">
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="mt-4 h-9 w-72 max-w-full" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
          <Skeleton className="hidden h-80 w-full rounded-2xl lg:block" />
          <div className="space-y-4">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </main>
  );
}
