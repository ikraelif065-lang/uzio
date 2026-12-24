import { cn, formatPrice } from "@/lib/utils";

const sizes = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl",
} as const;

export function PriceDisplay({
  amount,
  size = "md",
  suffix,
  className,
}: {
  amount: number;
  size?: keyof typeof sizes;
  suffix?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1.5 font-semibold tracking-tight text-brand-950",
        className
      )}
    >
      <span className={sizes[size]}>{formatPrice(amount)}</span>
      {suffix ? (
        <span className="text-xs font-normal text-slate-500">{suffix}</span>
      ) : null}
    </span>
  );
}
