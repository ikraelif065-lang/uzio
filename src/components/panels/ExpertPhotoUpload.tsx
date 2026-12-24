"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, Info, Loader2, Trash2, Upload } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import type { AvatarTone } from "@/lib/types";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export function ExpertPhotoUpload({
  name,
  tone,
  photo,
  onChanged,
}: {
  name: string;
  tone: AvatarTone;
  photo: string | null;
  onChanged: () => Promise<void> | void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function resetSelection() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setMessage(null);
    const selected = event.target.files?.[0] ?? null;
    if (!selected) return;
    if (!ALLOWED.includes(selected.type)) {
      setError("Yalnızca JPG, PNG veya WEBP yükleyebilirsin.");
      resetSelection();
      return;
    }
    if (selected.size > MAX_BYTES) {
      setError("Fotoğraf en fazla 2 MB olabilir.");
      resetSelection();
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function upload() {
    if (!file || pending) return;
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const form = new FormData();
      form.set("photo", file);
      const response = await fetch("/api/expert/photo", { method: "POST", body: form });
      const json = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!response.ok || !json?.ok) {
        setError(json?.message ?? "Fotoğraf yüklenemedi.");
        return;
      }
      resetSelection();
      setMessage("Profil fotoğrafın güncellendi.");
      await onChanged();
    } catch {
      setError("Sunucuya ulaşılamadı.");
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (removing) return;
    setRemoving(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/expert/photo", { method: "DELETE" });
      const json = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!response.ok || !json?.ok) {
        setError(json?.message ?? "Fotoğraf kaldırılamadı.");
        return;
      }
      resetSelection();
      setMessage("Profil fotoğrafı kaldırıldı. Baş harfler görünecek.");
      await onChanged();
    } catch {
      setError("Sunucuya ulaşılamadı.");
    } finally {
      setRemoving(false);
    }
  }

  const shownSrc = preview ?? photo ?? undefined;

  return (
    <div className="rounded-2xl border border-slate-200/80 p-5">
      <h3 className="text-sm font-semibold text-brand-950">Profil fotoğrafı</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">
        Fotoğrafın uzman kartında, profilinde ve hizmet sayfalarında görünür.
        Kare (1:1) ve en az 200×200 piksel önerilir.
      </p>

      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative w-fit">
          <Avatar
            name={name}
            tone={tone}
            size="xl"
            src={shownSrc}
          />
          <span
            className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-brand-900 text-white shadow-sm"
            aria-hidden="true"
          >
            <Camera className="h-4 w-4" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="expert-photo-input"
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-brand-900 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Fotoğraf seç
              <input
                ref={inputRef}
                id="expert-photo-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFile}
                className="sr-only"
              />
            </label>

            {file ? (
              <Button type="button" size="sm" onClick={() => void upload()} disabled={pending}>
                {pending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4" aria-hidden="true" />
                )}
                {pending ? "Yükleniyor…" : "Yükle"}
              </Button>
            ) : null}

            {file ? (
              <Button type="button" variant="ghost" size="sm" onClick={resetSelection} disabled={pending}>
                Vazgeç
              </Button>
            ) : null}

            {photo && !file ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => void remove()} disabled={removing}>
                {removing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                )}
                Kaldır
              </Button>
            ) : null}
          </div>
          <p className="mt-2 text-xs text-slate-400">JPG, PNG veya WEBP · en fazla 2 MB</p>
        </div>
      </div>

      {file ? (
        <p className="mt-3 text-xs text-slate-500">
          Seçilen dosya: <span className="font-medium text-brand-950">{file.name}</span> · Yüklemek için “Yükle”ye bas.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-xl border border-accent-200 bg-accent-50/70 px-3.5 py-2.5 text-sm text-accent-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {message}
        </p>
      ) : null}
    </div>
  );
}
