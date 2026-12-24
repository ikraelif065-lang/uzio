"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/uzmanlar", label: "Uzmanlar" },
  { href: "/kategoriler", label: "Kategoriler" },
  { href: "/#nasil-calisir", label: "Nasıl çalışır" },
];

interface NavUser {
  name: string;
  role: "customer" | "expert";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  /* The menu is "open" only for the route it was opened on, so a route
     change closes it automatically without an extra effect. */
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (next: boolean) => setOpenPath(next ? pathname : null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { user?: NavUser | null }) => {
        if (!cancelled) setUser(data.user ?? null);
      })
      .catch(() => {
        /* oturum bilgisi alınamazsa misafir görünümü kalır */
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* yoksay */
    }
    setUser(null);
    setOpen(false);
    if (pathname.startsWith("/panelim") || pathname.startsWith("/uzman-paneli")) {
      router.push("/");
    }
    router.refresh();
  }

  const panelHref = user?.role === "expert" ? "/uzman-paneli" : "/panelim";
  const panelLabel = user?.role === "expert" ? "Uzman Paneli" : "Panelim";

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-brand-950 text-brand-100 md:block">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-xs">
          <Link
            href="/uzman-ol"
            className="inline-flex items-center gap-1.5 rounded-md text-brand-100 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
            Uzman mısın? Kendi mağazanı UZIO&apos;da aç.
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-5">
            <Link
              href="/panelim"
              className="inline-flex items-center gap-1.5 rounded-md text-brand-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              Panelim
            </Link>
            <Link
              href="/uzman-paneli"
              className="inline-flex items-center gap-1.5 rounded-md text-brand-200 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <Store className="h-3.5 w-3.5" aria-hidden="true" />
              Uzman Paneli
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="container-page flex h-[68px] items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Ana navigasyon" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive =
                  !link.href.includes("#") &&
                  (pathname === link.href || pathname.startsWith(`${link.href}/`));
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                        isActive
                          ? "bg-brand-50 text-brand-950"
                          : "text-slate-600 hover:bg-slate-50 hover:text-brand-950"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/uzman-ol"
                  aria-current={pathname === "/uzman-ol" ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                    pathname === "/uzman-ol"
                      ? "bg-brand-50 text-brand-950"
                      : "text-slate-600 hover:bg-slate-50 hover:text-brand-950"
                  )}
                >
                  <Sparkles className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  Uzman ol
                </Link>
              </li>
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Link
                  href={panelHref}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-brand-950 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  {user.name.split(" ")[0]} · {panelLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <ButtonLink href="/giris" variant="ghost" size="sm">
                  Giriş yap
                </ButtonLink>
                <ButtonLink href="/kayit" variant="primary" size="sm">
                  Kayıt ol
                </ButtonLink>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-brand-900 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 lg:hidden"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-[68px] z-40 overflow-y-auto border-t border-slate-200 bg-white lg:hidden"
        >
          <nav aria-label="Mobil navigasyon" className="container-page py-5">
            <ul className="space-y-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3.5 py-3 text-[15px] font-medium text-brand-950 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/uzman-ol"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3.5 py-3 text-[15px] font-medium text-brand-950 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <Sparkles className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  Uzman ol
                </Link>
              </li>
            </ul>

            <div className="mt-4 grid gap-2 border-t border-slate-100 pt-5">
              {user ? (
                <>
                  <p className="px-1 text-sm text-slate-600">
                    <span className="font-semibold text-brand-950">
                      {user.name}
                    </span>{" "}
                    olarak giriş yaptın.
                  </p>
                  <ButtonLink
                    href={panelHref}
                    variant="primary"
                    onClick={() => setOpen(false)}
                    className="w-full"
                  >
                    {panelLabel}
                  </ButtonLink>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Çıkış yap
                  </Button>
                </>
              ) : (
                <>
                  <ButtonLink
                    href="/giris"
                    variant="outline"
                    onClick={() => setOpen(false)}
                    className="w-full"
                  >
                    Giriş yap
                  </ButtonLink>
                  <ButtonLink
                    href="/kayit"
                    variant="primary"
                    onClick={() => setOpen(false)}
                    className="w-full"
                  >
                    Kayıt ol
                  </ButtonLink>
                </>
              )}
            </div>

            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Paneller
              </p>
              <div className="mt-3 grid gap-2">
                <Link
                  href="/panelim"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-sm font-medium text-brand-900 shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <LayoutDashboard className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Müşteri Paneli
                </Link>
                <Link
                  href="/uzman-paneli"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 text-sm font-medium text-brand-900 shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <Store className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Uzman Paneli
                </Link>
              </div>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
