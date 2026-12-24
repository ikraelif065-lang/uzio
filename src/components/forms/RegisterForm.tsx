"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Check,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Phone,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  FormField,
  inputClasses,
  selectClasses,
} from "@/components/forms/FormField";
import { categories } from "@/lib/data/categories";
import { formatTcInput, isValidTcKimlik } from "@/lib/tc";
import { cn } from "@/lib/utils";

type Role = "customer" | "expert";

interface Errors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirm?: string;
  category?: string;
  expertise?: string;
  tcNo?: string;
  school?: string;
  document?: string;
  terms?: string;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^0?5\d{9}$/;

const DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;
const DOCUMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

function validateDocument(file: File | null): string | undefined {
  if (!file) return "EÄŸitim belgeni veya sertifikanÄ± seÃ§.";
  if (!DOCUMENT_TYPES.includes(file.type)) {
    return "YalnÄ±zca PDF, JPG, PNG veya WEBP yÃ¼kleyebilirsin.";
  }
  if (file.size > DOCUMENT_MAX_BYTES) {
    return "Belge en fazla 5 MB olabilir.";
  }
  return undefined;
}

const roleOptions: {
  id: Role;
  title: string;
  description: string;
  icon: typeof UserRound;
}[] = [
  {
    id: "customer",
    title: "MÃ¼ÅŸteriyim",
    description: "Uzman keÅŸfet, hizmetleri incele ve randevu oluÅŸtur.",
    icon: UserRound,
  },
  {
    id: "expert",
    title: "UzmanÄ±m",
    description: "Kendi dijital maÄŸazanÄ± aÃ§, hizmetlerini sun.",
    icon: Briefcase,
  },
];

export function RegisterForm({
  initialRole = "customer",
}: {
  initialRole?: Role;
}) {
  const [role, setRole] = useState<Role>(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [category, setCategory] = useState("");
  const [expertise, setExpertise] = useState("");
  const [experience, setExperience] = useState("");
  const [tcNo, setTcNo] = useState("");
  const [school, setSchool] = useState("");
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [terms, setTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  function validate(): Errors {
    const nextErrors: Errors = {};

    if (name.trim().length < 3 || name.trim().split(/\s+/).length < 2) {
      nextErrors.name = "Ad ve soyadÄ±nÄ± gir.";
    }
    if (!email.trim()) {
      nextErrors.email = "E-posta adresini gir.";
    } else if (!emailPattern.test(email.trim())) {
      nextErrors.email = "GeÃ§erli bir e-posta adresi gir.";
    }
    if (phone.trim()) {
      const digits = phone.replace(/\D/g, "");
      if (!phonePattern.test(digits)) {
        nextErrors.phone = "GeÃ§erli bir telefon numarasÄ± gir. Ã–rn: 05xx xxx xx xx";
      }
    }
    if (!password) {
      nextErrors.password = "Bir ÅŸifre belirle.";
    } else if (password.length < 8) {
      nextErrors.password = "Åifre en az 8 karakter olmalÄ±.";
    }
    if (!confirm) {
      nextErrors.confirm = "Åifreni tekrar gir.";
    } else if (confirm !== password) {
      nextErrors.confirm = "Åifreler eÅŸleÅŸmiyor.";
    }

    if (role === "expert") {
      if (!category) {
        nextErrors.category = "Bir kategori seÃ§.";
      }
      if (expertise.trim().length < 2) {
        nextErrors.expertise = "UzmanlÄ±k alanÄ±nÄ± yaz.";
      }
      if (!tcNo.trim()) {
        nextErrors.tcNo = "T.C. kimlik numaranÄ± gir.";
      } else if (!isValidTcKimlik(tcNo)) {
        nextErrors.tcNo = "GeÃ§erli bir T.C. kimlik numarasÄ± gir (11 hane).";
      }
      if (school.trim().length < 2) {
        nextErrors.school = "Mezun olduÄŸun okulu veya belge veren kurumu yaz.";
      }
      const documentError = validateDocument(documentFile);
      if (documentError) nextErrors.document = documentError;
    }

    if (!terms) {
      nextErrors.terms = "Devam etmek iÃ§in koÅŸullarÄ± kabul etmelisin.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError(null);

    const order: (keyof Errors)[] = [
      "name",
      "email",
      "phone",
      "password",
      "confirm",
      "category",
      "expertise",
      "tcNo",
      "school",
      "document",
      "terms",
    ];
    const firstError = order.find((key) => nextErrors[key]);
    if (firstError) {
      document.getElementById(`register-${firstError}`)?.focus();
      return;
    }

    const formData = new FormData();
    formData.set("role", role);
    formData.set("name", name.trim());
    formData.set("email", email.trim());
    formData.set("phone", phone.trim());
    formData.set("password", password);
    formData.set("terms", String(terms));
    if (role === "expert") {
      formData.set("category", category);
      formData.set("expertise", expertise.trim());
      formData.set("experience", experience);
      formData.set("tcNo", tcNo);
      formData.set("school", school.trim());
      if (documentFile) formData.set("document", documentFile);
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; message?: string; errors?: Record<string, string> }
        | null;
      if (!response.ok || !data?.ok) {
        if (data?.errors) {
          setErrors(data.errors as Errors);
          setFormError("LÃ¼tfen iÅŸaretli alanlarÄ± kontrol et.");
        } else if (response.status === 409) {
          setErrors({ email: "Bu e-posta adresiyle bir hesap zaten var." });
        } else {
          setFormError(data?.message ?? "KayÄ±t tamamlanamadÄ±. LÃ¼tfen tekrar dene.");
        }
        return;
      }
      router.push(role === "expert" ? "/uzman-paneli" : "/panelim");
      router.refresh();
    } catch {
      setFormError("Sunucuya ulaÅŸÄ±lamadÄ±. LÃ¼tfen tekrar dene.");
    } finally {
      setPending(false);
    }
  }

  const describedBy = (key: keyof Errors, hintId?: string) =>
    errors[key]
      ? `register-${key}-error`
      : hintId
        ? hintId
        : undefined;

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
        <fieldset>
          <legend className="mb-2.5 text-sm font-medium text-brand-950">
            NasÄ±l kayÄ±t olmak istersin?
          </legend>
          <div
            className="grid gap-3 sm:grid-cols-2"
            role="radiogroup"
            aria-label="Hesap tÃ¼rÃ¼"
          >
            {roleOptions.map((option) => {
              const isActive = role === option.id;
              const Icon = option.icon;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition-all focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2",
                    isActive
                      ? "border-brand-900 bg-brand-50/60 ring-1 ring-brand-900"
                      : "border-slate-200 hover:border-brand-300"
                  )}
                >
                  <input
                    type="radio"
                    name="register-role"
                    value={option.id}
                    checked={isActive}
                    onChange={() => {
                      setRole(option.id);
                      setFormError(null);
                    }}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors",
                      isActive
                        ? "bg-brand-900 text-white"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 pr-5">
                    <span className="block text-sm font-semibold text-brand-950">
                      {option.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                      {option.description}
                    </span>
                  </span>
                  {isActive ? (
                    <Check
                      className="absolute right-3.5 top-3.5 h-4 w-4 text-brand-900"
                      aria-hidden="true"
                    />
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>

        <FormField id="register-name" label="Ad soyad" error={errors.name} required>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ã–rn: Elif YÄ±lmaz"
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={describedBy("name")}
            className={inputClasses}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="register-email" label="E-posta" error={errors.email} required>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ornek@eposta.com"
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={describedBy("email")}
                className={cn(inputClasses, "pl-11")}
              />
            </div>
          </FormField>

          <FormField
            id="register-phone"
            label="Telefon"
            error={errors.phone}
            hint="Ä°steÄŸe baÄŸlÄ±"
          >
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="05xx xxx xx xx"
                aria-invalid={errors.phone ? "true" : undefined}
                aria-describedby={describedBy("phone", "register-phone-hint")}
                className={cn(inputClasses, "pl-11")}
              />
            </div>
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="register-password"
            label="Åifre"
            error={errors.password}
            hint="En az 8 karakter"
            required
          >
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                aria-invalid={errors.password ? "true" : undefined}
                aria-describedby={describedBy("password", "register-password-hint")}
                className={cn(inputClasses, "pl-11 pr-12")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Åifreyi gizle" : "Åifreyi gÃ¶ster"}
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

          <FormField
            id="register-confirm"
            label="Åifre tekrarÄ±"
            error={errors.confirm}
            required
          >
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-confirm"
                name="confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                aria-invalid={errors.confirm ? "true" : undefined}
                aria-describedby={describedBy("confirm")}
                className={cn(inputClasses, "pl-11")}
              />
            </div>
          </FormField>
        </div>

        {role === "expert" ? (
          <div className="space-y-5 rounded-2xl border border-brand-100 bg-brand-50/40 p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-950">
              <Sparkles className="h-4 w-4 text-accent-600" aria-hidden="true" />
              Uzman bilgileri
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="register-category"
                label="Kategori"
                error={errors.category}
                required
              >
                <select
                  id="register-category"
                  name="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-invalid={errors.category ? "true" : undefined}
                  aria-describedby={describedBy("category")}
                  className={selectClasses}
                >
                  <option value="">Kategori seÃ§</option>
                  {categories.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField id="register-expertise" label="UzmanlÄ±k alanÄ±" error={errors.expertise} required>
                <input
                  id="register-expertise"
                  name="expertise"
                  type="text"
                  value={expertise}
                  onChange={(event) => setExpertise(event.target.value)}
                  placeholder="Ã–rn: Klinik Psikolog"
                  aria-invalid={errors.expertise ? "true" : undefined}
                  aria-describedby={describedBy("expertise")}
                  className={inputClasses}
                />
              </FormField>
            </div>

            <FormField
              id="register-tcNo"
              label="T.C. kimlik numarasÄ±"
              error={errors.tcNo}
              hint="YalnÄ±zca kimlik doÄŸrulamasÄ± iÃ§in kullanÄ±lÄ±r; profilde gÃ¶sterilmez."
              required
            >
              <input
                id="register-tcNo"
                name="tcNo"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={11}
                value={tcNo}
                onChange={(event) => {
                  setTcNo(formatTcInput(event.target.value));
                  setFormError(null);
                }}
                placeholder="11 haneli kimlik numaran"
                aria-invalid={errors.tcNo ? "true" : undefined}
                aria-describedby={describedBy("tcNo", "register-tcNo-hint")}
                className={inputClasses}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="register-experience" label="Deneyim">
                <select
                  id="register-experience"
                  name="experience"
                  value={experience}
                  onChange={(event) => setExperience(event.target.value)}
                  className={selectClasses}
                >
                  <option value="">Deneyim yÄ±lÄ± seÃ§</option>
                  <option value="0-1">1 yÄ±ldan az</option>
                  <option value="1-3">1 â€“ 3 yÄ±l</option>
                  <option value="3-5">3 â€“ 5 yÄ±l</option>
                  <option value="5-10">5 â€“ 10 yÄ±l</option>
                  <option value="10+">10 yÄ±l ve Ã¼zeri</option>
                </select>
              </FormField>

              <FormField
                id="register-school"
                label="Mezuniyet / belge veren kurum"
                error={errors.school}
                required
              >
                <input
                  id="register-school"
                  name="school"
                  type="text"
                  value={school}
                  onChange={(event) => setSchool(event.target.value)}
                  placeholder="Ã–rn: Ä°stanbul Ãœniversitesi"
                  aria-invalid={errors.school ? "true" : undefined}
                  aria-describedby={describedBy("school")}
                  className={inputClasses}
                />
              </FormField>
            </div>

            <div>
              <FormField
                id="register-document"
                label="EÄŸitim belgesi / diploma / sertifika"
                error={errors.document}
                hint="PDF, JPG, PNG veya WEBP Â· en fazla 5 MB"
                required
              >
                <input
                  id="register-document"
                  name="document"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setDocumentFile(file);
                    setErrors((current) => ({
                      ...current,
                      document: validateDocument(file),
                    }));
                    setFormError(null);
                  }}
                  aria-invalid={errors.document ? "true" : undefined}
                  aria-describedby={describedBy("document", "register-document-hint")}
                  className={cn(
                    inputClasses,
                    "h-auto cursor-pointer py-2 text-xs file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-brand-800 hover:file:bg-brand-100"
                  )}
                />
              </FormField>
              <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <strong className="font-semibold">Belge yÃ¼kleme henÃ¼z aktif deÄŸil.</strong>{" "}
                  Dosya seÃ§imi yalnÄ±zca Ã¶nizleme amaÃ§lÄ±dÄ±r; hiÃ§bir belge
                  sunucuya gÃ¶nderilmez veya kaydedilmez. YayÄ±na alÄ±ndÄ±ÄŸÄ±nda
                  belgeler UZIO ekibi tarafÄ±ndan incelenip &ldquo;DoÄŸrulanmÄ±ÅŸ
                  uzman&rdquo; rozetiyle profiline yansÄ±tÄ±lacak.
                </span>
              </div>
            </div>
          </div>
        ) : null}

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-slate-600">
            <input
              id="register-terms"
              type="checkbox"
              name="terms"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              aria-invalid={errors.terms ? "true" : undefined}
              aria-describedby={errors.terms ? "register-terms-error" : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            />
            <span>
              KullanÄ±m koÅŸullarÄ±nÄ± ve gizlilik politikasÄ±nÄ± okudum, kabul
              ediyorum.
            </span>
          </label>
          {errors.terms ? (
            <p
              id="register-terms-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-rose-600"
            >
              {errors.terms}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="md" className="w-full">
          {role === "expert" ? "Uzman olarak kayÄ±t ol" : "KayÄ±t ol"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Zaten hesabÄ±n var mÄ±?{" "}
        <Link
          href="/giris"
          className="rounded font-medium text-brand-900 underline-offset-4 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          GiriÅŸ yap
        </Link>
      </p>
      {role === "customer" ? (
        <p className="mt-2 text-center text-sm text-slate-600">
          Uzman mÄ±sÄ±n?{" "}
          <button
            type="button"
            onClick={() => {
              setRole("expert");
              setErrors({});
              setFormError(null);
            }}
            className="rounded font-medium text-accent-700 underline-offset-4 transition-colors hover:text-accent-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
          >
            Uzman olarak kayÄ±t ol
          </button>
        </p>
      ) : null}
    </div>
  );
}

