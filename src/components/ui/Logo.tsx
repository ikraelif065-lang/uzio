import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  variant = "dark",
  className,
}: {
  variant?: "dark" | "light";
  className?: string;
}) {
  const light = variant === "light";
  return (
    <Link
      href="/"
      aria-label="UZIO ana sayfa"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
        className
      )}
    >
      <span
        className={cn(
          "grid h-9 w-9 place-items-center rounded-[11px] shadow-sm",
          light ? "bg-white" : "bg-brand-900"
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path
            d="M6.5 5v7.5a5.5 5.5 0 0 0 11 0V5"
            stroke={light ? "#0f2138" : "#ffffff"}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="18.2" cy="5" r="2" fill="#1f9b6c" />
        </svg>
      </span>
      <span
        className={cn(
          "text-[21px] font-semibold leading-none tracking-tight",
          light ? "text-white" : "text-brand-950"
        )}
      >
        UZIO
        <span className="text-accent-500">.</span>
      </span>
    </Link>
  );
}
