"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function FavoriteButton({ expertSlug }: { expertSlug: string }) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/favorites?expert=${encodeURIComponent(expertSlug)}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { authenticated?: boolean; favorite?: boolean }) => {
        if (cancelled) return;
        setAuthenticated(Boolean(data.authenticated));
        setFavorite(Boolean(data.favorite));
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [expertSlug]);

  async function toggle() {
    if (!authenticated) {
      router.push(`/giris?next=${encodeURIComponent(`/uzman/${expertSlug}`)}`);
      return;
    }
    if (pending) return;
    setPending(true);
    try {
      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expertSlug }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; favorite?: boolean }
        | null;
      if (response.status === 401) {
        router.push(`/giris?next=${encodeURIComponent(`/uzman/${expertSlug}`)}`);
        return;
      }
      if (response.ok && data?.ok) setFavorite(Boolean(data.favorite));
    } catch {
      /* yoksay */
    } finally {
      setPending(false);
    }
  }

  if (!ready) return null;

  return (
    <Button
      type="button"
      variant="outline"
      size="md"
      onClick={() => void toggle()}
      disabled={pending}
      aria-pressed={favorite}
      className="w-full"
    >
      <Heart
        className={favorite ? "h-4 w-4 fill-rose-500 text-rose-500" : "h-4 w-4"}
        aria-hidden="true"
      />
      {favorite ? "Favorilerde" : "Favorilere ekle"}
    </Button>
  );
}
