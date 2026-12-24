import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CategoryCard({
  category,
  expertCount,
  serviceCount,
  description,
  className,
}: {
  category: Category;
  expertCount: number;
  serviceCount: number;
  description?: string;
  className?: string;
}) {
  const href = `/uzmanlar?kategori=${category.slug}`;
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift group-focus-within:ring-2 group-focus-within:ring-brand-600 group-focus-within:ring-offset-2",
        className
      )}
    >
      <div className="mb-4 flex items-start justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-800 transition-colors duration-300 group-hover:bg-brand-900 group-hover:text-white">
          <CategoryIcon name={category.icon} className="h-6 w-6" />
        </span>
        <ArrowUpRight
          className="h-5 w-5 text-slate-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700"
          aria-hidden="true"
        />
      </div>
      <h3 className="text-base font-semibold text-brand-950">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
        >
          {category.name}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
        {description ?? category.shortDescription}
      </p>
      <p className="mt-4 text-xs font-medium text-slate-500">
        {expertCount} uzman · {serviceCount} hizmet
      </p>
    </article>
  );
}
