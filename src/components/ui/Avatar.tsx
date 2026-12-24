import Image from "next/image";
import type { AvatarTone } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

const tones: Record<AvatarTone, string> = {
  navy: "from-brand-100 to-brand-200 text-brand-800",
  emerald: "from-emerald-100 to-emerald-200 text-emerald-800",
  amber: "from-amber-100 to-amber-200 text-amber-800",
  rose: "from-rose-100 to-rose-200 text-rose-800",
  sky: "from-sky-100 to-sky-200 text-sky-800",
  violet: "from-violet-100 to-violet-200 text-violet-800",
};

const sizes = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl sm:h-28 sm:w-28 sm:text-3xl",
} as const;

const pixelSizes = {
  sm: 36,
  md: 48,
  lg: 64,
  xl: 112,
} as const;

export function Avatar({
  name,
  tone = "navy",
  size = "md",
  src,
  className,
  priority = false,
}: {
  name: string;
  tone?: AvatarTone;
  size?: keyof typeof sizes;
  src?: string;
  className?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <span
        className={cn(
          "relative inline-flex shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-black/[0.06]",
          sizes[size],
          className
        )}
      >
        <Image
          src={src}
          alt={`${name} profil fotoğrafı`}
          width={pixelSizes[size]}
          height={pixelSizes[size]}
          priority={priority}
          sizes="(max-width: 640px) 64px, 112px"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full bg-gradient-to-br font-semibold ring-1 ring-inset ring-black/[0.04]",
        tones[tone],
        sizes[size],
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
