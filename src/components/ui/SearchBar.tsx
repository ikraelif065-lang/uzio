"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchBar({
  size = "md",
  initialQuery = "",
  placeholder = "Hizmet, uzman veya kategori ara",
  className,
  inputId = "site-search",
  autoFocus = false,
}: {
  size?: "md" | "lg";
  initialQuery?: string;
  placeholder?: string;
  className?: string;
  inputId?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const large = size === "lg";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    router.push(query ? `/uzmanlar?q=${encodeURIComponent(query)}` : "/uzmanlar");
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white shadow-card transition-shadow focus-within:border-brand-400 focus-within:shadow-lift",
        large ? "p-2" : "p-1.5",
        className
      )}
    >
      <label htmlFor={inputId} className="sr-only">
        Uzman veya hizmet ara
      </label>
      <div className="relative flex-1">
        <Search
          className={cn(
            "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400",
            large ? "h-5 w-5" : "h-[18px] w-[18px]"
          )}
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="search"
          name="q"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          autoFocus={autoFocus}
          className={cn(
            "w-full bg-transparent pl-11 pr-3 text-brand-950 placeholder:text-slate-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden",
            large ? "h-12 text-base" : "h-11 text-sm"
          )}
        />
      </div>
      <button
        type="submit"
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-900 font-medium text-white shadow-sm transition-all hover:bg-brand-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
          large ? "h-12 px-6 text-sm sm:px-7 sm:text-base" : "h-11 px-4 text-sm"
        )}
      >
        <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
        <span className={large ? "hidden sm:inline" : ""}>Ara</span>
      </button>
    </form>
  );
}
