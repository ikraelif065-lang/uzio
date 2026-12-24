import { Star } from "lucide-react";
import { cn, formatRating } from "@/lib/utils";

const sizes = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
} as const;

export function RatingStars({
  rating,
  size = "sm",
  className,
}: {
  rating: number;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const iconSize = sizes[size];
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
  const stars = [0, 1, 2, 3, 4];

  return (
    <span
      role="img"
      aria-label={`5 üzerinden ${formatRating(rating)} puan`}
      className={cn("relative inline-flex shrink-0", className)}
    >
      <span className="flex gap-0.5 text-slate-200" aria-hidden="true">
        {stars.map((index) => (
          <Star key={index} className={cn(iconSize, "fill-current")} strokeWidth={0} />
        ))}
      </span>
      <span
        className="absolute inset-0 flex gap-0.5 overflow-hidden text-amber-400"
        style={{ width: `${percent}%` }}
        aria-hidden="true"
      >
        {stars.map((index) => (
          <Star
            key={index}
            className={cn(iconSize, "shrink-0 fill-current")}
            strokeWidth={0}
          />
        ))}
      </span>
    </span>
  );
}
