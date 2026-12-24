import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClasses =
  "block h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-brand-950 shadow-[0_1px_2px_rgba(11,31,58,0.03)] transition placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/10 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:focus:ring-rose-500/10";

export const selectClasses = cn(inputClasses, "appearance-none pr-10");

export const textareaClasses = cn(
  inputClasses,
  "h-auto min-h-28 py-3 leading-relaxed"
);

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  children,
  className,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-brand-950"
      >
        {label}
        {required ? (
          <span className="text-rose-500" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
