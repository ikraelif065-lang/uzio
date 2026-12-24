"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Info, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField, inputClasses } from "@/components/forms/FormField";
import { cn } from "@/lib/utils";

interface Errors {
  email?: string;
  password?: string;
}

interface SessionResponse {
  ok: boolean;
  error?: string;
  message?: string;
  user?: { role: "customer" | "expert" };
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function safeNext(): string | null {
  if (typeof window === "undefined") return null;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!email.trim()) nextErrors.email = "E-posta adresini gir.";
    else if (!emailPattern.test(email.trim())) nextErrors.email = "Geçerli bir e-posta adresi gir.";
    if (!password) nextErrors.password = "Şifreni gir.";

    setErrors(nextErrors);
    setFormError(null);
    if (nextErrors.email || nextErrors.password) {
      document.getElementById(nextErrors.email ? "login-email" : "login-password")?.focus();
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await response.json().catch(() => null)) as SessionResponse | null;
      if (!response.ok || !data?.ok) {
        if (response.status === 401) {
          setFormError("E-posta veya şifre hatalı.");
        } else {
          setFormError(data?.message ?? "Giriş yapılamadı. Lütfen tekrar dene.");
        }
        return;
      }
      const next = safeNext();
      const role = data.user?.role ?? "customer";
      router.push(next ?? (role === "expert" ? "/uzman-paneli" : "/panelim"));
      router.refresh();
    } catch {
      setFormError("Sunucuya ulaşılamadı. Lütfen tekrar dene.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      {formError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-relaxed text-rose-700"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormField id="login-email" label="E-posta" error={errors.email} required>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ornek@eposta.com"
              aria-invalid={errors.email ? "true" : undefined}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              className={cn(inputClasses, "pl-11")}
            />
          </div>
        </FormField>

        <FormField id="login-password" label="Şifre" error={errors.password} required>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              aria-invalid={errors.password ? "true" : undefined}
              aria-describedby={errors.password ? "login-password-error" : undefined}
              className={cn(inputClasses, "pl-11 pr-12")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              {showPassword ? (
                <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </FormField>

        <Button type="submit" size="md" className="w-full" disabled={pending}>
          {pending ? "Giriş yapılıyor…" : "Giriş yap"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Hesabın yok mu?{" "}
        <Link
          href="/kayit"
          className="rounded font-medium text-brand-900 underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          Kayıt ol
        </Link>
      </p>

      {process.env.NODE_ENV !== "production" ? (
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Geliştirme için demo hesaplar
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
            <li>
              <span className="font-medium text-brand-950">Müşteri:</span> musteri@uzio.test
            </li>
            <li>
              <span className="font-medium text-brand-950">Uzman:</span> uzman@uzio.test
            </li>
            <li>
              <span className="font-medium text-brand-950">Şifre:</span> UzioDemo123!
            </li>
          </ul>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            Bu hesaplar yalnızca yerel geliştirme ortamında oluşturulur.
          </p>
        </div>
      ) : null}
    </div>
  );
}
