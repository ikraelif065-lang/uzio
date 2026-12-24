"use client";

import { useState, type FormEvent } from "react";
import { Info, ListChecks, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  FormField,
  inputClasses,
  selectClasses,
  textareaClasses,
} from "@/components/forms/FormField";
import { categories } from "@/lib/data/categories";
import { formatDuration, formatPrice } from "@/lib/utils";

export interface PanelService {
  id: string;
  slug: string;
  title: string;
  price: number;
  category: string;
  summary: string;
  durationMin: number;
  format: string;
  description: string;
  includes: string;
  editable: boolean;
}

interface ServiceDraft {
  title: string;
  category: string;
  summary: string;
  description: string;
  durationMin: string;
  format: string;
  price: string;
  includes: string;
}

const emptyDraft: ServiceDraft = {
  title: "",
  category: "danismanlik",
  summary: "",
  description: "",
  durationMin: "50",
  format: "Online",
  price: "500",
  includes: "",
};

export function ExpertServicesManager({
  services,
  defaultCategory,
  onChanged,
}: {
  services: PanelService[];
  defaultCategory: string;
  onChanged: () => Promise<void> | void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ServiceDraft>({ ...emptyDraft, category: defaultCategory });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function openNew() {
    setEditingId(null);
    setDraft({ ...emptyDraft, category: defaultCategory });
    setErrors({});
    setMessage(null);
    setFormOpen(true);
  }

  function openEdit(service: PanelService) {
    setEditingId(service.id);
    setDraft({
      title: service.title,
      category: service.category,
      summary: service.summary,
      description: service.description,
      durationMin: String(service.durationMin),
      format: service.format,
      price: String(service.price),
      includes: service.includes,
    });
    setErrors({});
    setMessage(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage(null);
    setErrors({});

    const payload = {
      title: draft.title,
      category: draft.category,
      summary: draft.summary,
      description: draft.description,
      durationMin: Number(draft.durationMin),
      format: draft.format,
      price: Number(draft.price),
      includes: draft.includes,
    };

    try {
      const response = await fetch(
        editingId ? `/api/expert/services/${editingId}` : "/api/expert/services",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = (await response.json().catch(() => null)) as
        | { ok?: boolean; errors?: Record<string, string>; message?: string }
        | null;
      if (!response.ok || !json?.ok) {
        setErrors(json?.errors ?? {});
        if (!json?.errors) setMessage({ tone: "error", text: json?.message ?? "Hizmet kaydedilemedi." });
        return;
      }
      setMessage({
        tone: "ok",
        text: editingId ? "Hizmet güncellendi." : "Hizmet yayına alındı. Müşteriler artık bu hizmeti görebilir.",
      });
      setFormOpen(false);
      setEditingId(null);
      await onChanged();
    } catch {
      setMessage({ tone: "error", text: "Sunucuya ulaşılamadı." });
    } finally {
      setPending(false);
    }
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    setMessage(null);
    try {
      const response = await fetch(`/api/expert/services/${id}`, { method: "DELETE" });
      const json = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!response.ok || !json?.ok) {
        setMessage({ tone: "error", text: json?.message ?? "Hizmet silinemedi." });
        return;
      }
      setMessage({ tone: "ok", text: "Hizmet kaldırıldı." });
      await onChanged();
    } catch {
      setMessage({ tone: "error", text: "Sunucuya ulaşılamadı." });
    } finally {
      setDeletingId(null);
    }
  }

  const editable = services.some((service) => service.editable);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-brand-950">Hizmetlerim</h2>
          <p className="mt-1 text-sm text-slate-500">
            Hizmetlerini oluştur, fiyat ve sürelerini güncelle. Her hizmet için
            tek seans ve 4/8 seanslık paketler otomatik oluşturulur.
          </p>
        </div>
        {editable || services.length === 0 ? (
          <Button type="button" size="sm" onClick={openNew} className="shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Yeni hizmet
          </Button>
        ) : null}
      </div>

      {message ? (
        <div
          role={message.tone === "error" ? "alert" : "status"}
          className={
            message.tone === "error"
              ? "mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              : "mt-4 flex items-start gap-2.5 rounded-2xl border border-accent-200 bg-accent-50/70 p-4 text-sm text-accent-800"
          }
        >
          {message.tone === "ok" ? <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : null}
          {message.text}
        </div>
      ) : null}

      {services.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={ListChecks}
            title="Henüz hizmetin yok"
            description="İlk hizmetini oluşturduğunda uzman profilin ve keşfet listesinde görünmeye başlar."
            action={
              <Button type="button" size="sm" onClick={openNew}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                İlk hizmetini oluştur
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {services.map((service) => (
            <li
              key={service.id || service.slug}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-950">
                  {service.title}
                  <Badge tone="green">Yayında</Badge>
                  {!service.editable ? <Badge tone="navy">Örnek hizmet</Badge> : null}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{service.summary}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                  <span>{categories.find((item) => item.slug === service.category)?.name ?? service.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDuration(service.durationMin)} / seans</span>
                  <span aria-hidden="true">·</span>
                  <span>Başlangıç {formatPrice(service.price)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{service.format}</span>
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <ButtonLink href={`/hizmet/${service.slug}`} variant="outline" size="sm">
                  Görüntüle
                </ButtonLink>
                {service.editable ? (
                  <>
                    <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(service)}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Düzenle
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={deletingId === service.id}
                      onClick={() => void handleDelete(service.id)}
                      aria-label={`${service.title} hizmetini sil`}
                    >
                      {deletingId === service.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      Sil
                    </Button>
                  </>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      {!editable && services.length > 0 ? (
        <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Bu hesap demo uzman hesabıdır; hizmetleri örnek veridir ve
            düzenlenemez. Yeni kaydolan uzmanlar kendi hizmetlerini buradan
            oluşturup yönetebilir.
          </span>
        </p>
      ) : null}

      {formOpen ? (
        <div
          className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/40 p-4 sm:p-5"
          role="region"
          aria-label={editingId ? "Hizmeti düzenle" : "Yeni hizmet"}
        >
          <h3 className="text-sm font-semibold text-brand-950">
            {editingId ? "Hizmeti düzenle" : "Yeni hizmet oluştur"}
          </h3>
          <form onSubmit={handleSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
            <FormField id="service-title" label="Hizmet başlığı" error={errors.title} required>
              <input
                id="service-title"
                value={draft.title}
                onChange={(event) => setDraft((d) => ({ ...d, title: event.target.value }))}
                placeholder="Örn: Birebir İngilizce Konuşma Dersi"
                aria-invalid={errors.title ? "true" : undefined}
                className={inputClasses}
              />
            </FormField>
            <FormField id="service-category" label="Kategori" error={errors.category} required>
              <select
                id="service-category"
                value={draft.category}
                onChange={(event) => setDraft((d) => ({ ...d, category: event.target.value }))}
                className={selectClasses}
              >
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <FormField id="service-duration" label="Süre (dk)" error={errors.durationMin} required>
                <input
                  id="service-duration"
                  type="number"
                  min={15}
                  max={480}
                  value={draft.durationMin}
                  onChange={(event) => setDraft((d) => ({ ...d, durationMin: event.target.value }))}
                  aria-invalid={errors.durationMin ? "true" : undefined}
                  className={inputClasses}
                />
              </FormField>
              <FormField id="service-price" label="Fiyat (₺)" error={errors.price} required>
                <input
                  id="service-price"
                  type="number"
                  min={50}
                  max={50000}
                  step={10}
                  value={draft.price}
                  onChange={(event) => setDraft((d) => ({ ...d, price: event.target.value }))}
                  aria-invalid={errors.price ? "true" : undefined}
                  className={inputClasses}
                />
              </FormField>
              <FormField id="service-format" label="Görüşme biçimi" error={errors.format}>
                <select
                  id="service-format"
                  value={draft.format}
                  onChange={(event) => setDraft((d) => ({ ...d, format: event.target.value }))}
                  className={selectClasses}
                >
                  <option value="Online">Online</option>
                  <option value="Online / Yüz yüze">Online / Yüz yüze</option>
                </select>
              </FormField>
            </div>
            <FormField
              id="service-summary"
              label="Kısa açıklama"
              error={errors.summary}
              hint="Kartlarda görünür · 10–200 karakter"
              required
              className="sm:col-span-2"
            >
              <input
                id="service-summary"
                value={draft.summary}
                onChange={(event) => setDraft((d) => ({ ...d, summary: event.target.value }))}
                aria-invalid={errors.summary ? "true" : undefined}
                aria-describedby="service-summary-hint"
                className={inputClasses}
              />
            </FormField>
            <FormField
              id="service-description"
              label="Açıklama"
              error={errors.description}
              hint="En az 30 karakter. Hizmet sayfasında görünür."
              required
              className="sm:col-span-2"
            >
              <textarea
                id="service-description"
                rows={4}
                value={draft.description}
                onChange={(event) => setDraft((d) => ({ ...d, description: event.target.value }))}
                aria-invalid={errors.description ? "true" : undefined}
                aria-describedby="service-description-hint"
                className={textareaClasses}
              />
            </FormField>
            <FormField
              id="service-includes"
              label="Hizmete dahil olanlar"
              error={errors.includes}
              hint="Her satıra bir madde yaz (isteğe bağlı)."
              className="sm:col-span-2"
            >
              <textarea
                id="service-includes"
                rows={3}
                value={draft.includes}
                onChange={(event) => setDraft((d) => ({ ...d, includes: event.target.value }))}
                aria-describedby="service-includes-hint"
                className={textareaClasses}
              />
            </FormField>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" size="sm" disabled={pending}>
                {pending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                {editingId ? "Güncelle" : "Hizmeti yayınla"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFormOpen(false);
                  setEditingId(null);
                  setErrors({});
                }}
              >
                Vazgeç
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
