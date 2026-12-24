"use client";

import { useMemo, useState } from "react";
import { Info, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface EditableSchedule {
  editable: boolean;
  days: { weekday: number; day: string; times: string[]; knownTimes: string[] }[];
}

export function ExpertCalendarEditor({
  schedule,
  onChanged,
}: {
  schedule: EditableSchedule;
  onChanged: () => Promise<void> | void;
}) {
  const initial = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const day of schedule.days) map[day.weekday] = [...day.times];
    return map;
  }, [schedule]);
  const [draft, setDraft] = useState<Record<number, string[]>>(initial);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  function toggle(weekday: number, time: string) {
    if (!schedule.editable) return;
    setDirty(true);
    setMessage(null);
    setDraft((current) => {
      const list = current[weekday] ?? [];
      const next = list.includes(time)
        ? list.filter((item) => item !== time)
        : [...list, time].sort();
      return { ...current, [weekday]: next };
    });
  }

  async function save() {
    if (pending || !schedule.editable) return;
    setPending(true);
    setMessage(null);
    try {
      const days = schedule.days.map((day) => ({
        weekday: day.weekday,
        times: draft[day.weekday] ?? [],
      }));
      const response = await fetch("/api/expert/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days }),
      });
      const json = (await response.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!response.ok || !json?.ok) {
        setMessage({ tone: "error", text: json?.message ?? "Takvim kaydedilemedi." });
        return;
      }
      setDirty(false);
      setMessage({ tone: "ok", text: "Çalışma saatlerin güncellendi. Müşteriler randevu alırken bu saatleri görür." });
      await onChanged();
    } catch {
      setMessage({ tone: "error", text: "Sunucuya ulaşılamadı." });
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-brand-950">Takvimim</h2>
      <p className="mt-1 text-sm text-slate-500">
        Haftalık çalışma saatlerini seç. Müşteriler yalnızca seçtiğin
        saatlerde randevu oluşturabilir; dolu saatler otomatik kapanır.
      </p>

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

      <div className="mt-6 space-y-4">
        {schedule.days.map((day) => {
          const selected = draft[day.weekday] ?? [];
          return (
            <fieldset key={day.weekday} className="rounded-2xl border border-slate-200/80 p-4">
              <legend className="px-1 text-sm font-semibold text-brand-950">
                {day.day}
                <span className="ml-2 text-xs font-normal text-slate-500">
                  {selected.length > 0 ? `${selected.length} saat` : "Kapalı"}
                </span>
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {day.knownTimes.map((time) => {
                  const isActive = selected.includes(time);
                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => toggle(day.weekday, time)}
                      disabled={!schedule.editable}
                      aria-pressed={isActive}
                      aria-label={`${day.day} ${time}${isActive ? " seçili" : ""}`}
                      className={cn(
                        "h-9 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
                        isActive
                          ? "border-accent-600 bg-accent-600 text-white"
                          : "border-slate-200 bg-white text-slate-500 hover:border-brand-300 hover:text-brand-900"
                      )}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>

      {schedule.editable ? (
        <div className="mt-5">
          <Button type="button" onClick={() => void save()} disabled={pending || !dirty}>
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {pending ? "Kaydediliyor…" : dirty ? "Takvimi kaydet" : "Kayıtlı"}
          </Button>
        </div>
      ) : (
        <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Bu hesap demo uzman hesabıdır; çalışma saatleri örnek veridir ve
            düzenlenemez. Yeni kaydolan uzmanlar kendi takvimlerini buradan
            yönetebilir.
          </span>
        </p>
      )}
    </div>
  );
}
