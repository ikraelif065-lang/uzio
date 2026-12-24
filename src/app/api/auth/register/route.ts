import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { EMAIL_PATTERN, jsonError, sameOrigin } from "@/lib/api";
import {
  createSession,
  findUserByEmail,
  hashPassword,
  SESSION_COOKIE,
  sessionCookie,
  toSessionUser,
} from "@/lib/auth.server";
import { dbGet, dbRun, nowIso } from "@/lib/db.server";
import { categories } from "@/lib/data/categories";
import { slugify } from "@/lib/slug";
import { formatTcInput, isValidTcKimlik } from "@/lib/tc";
import type { AvatarTone } from "@/lib/types";

const DOC_TYPES: Record<string, { ext: string }> = {
  "application/pdf": { ext: "pdf" },
  "image/jpeg": { ext: "jpg" },
  "image/png": { ext: "png" },
  "image/webp": { ext: "webp" },
};
const DOC_MAX_BYTES = 5 * 1024 * 1024;
const TONES: AvatarTone[] = ["navy", "emerald", "amber", "rose", "sky", "violet"];

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  role: "customer" | "expert";
  name: string;
  phone: string;
  city: string;
  created_at: string;
}

function fieldText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function experienceYears(value: string): number {
  switch (value) {
    case "1-3":
      return 2;
    case "3-5":
      return 4;
    case "5-10":
      return 7;
    case "10+":
      return 10;
    default:
      return 1;
  }
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base || "uzman";
  let counter = 1;
  while (await dbGet<{ id: string }>("SELECT id FROM experts WHERE slug = ?", slug)) {
    counter += 1;
    slug = `${base}-${counter}`;
  }
  return slug;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return jsonError(403, "forbidden", "Geçersiz istek kaynağı.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError(400, "invalid_form", "Form verisi okunamadı.");
  }

  const role = fieldText(form, "role") === "expert" ? "expert" : "customer";
  const name = fieldText(form, "name");
  const email = fieldText(form, "email").toLowerCase();
  const phone = fieldText(form, "phone");
  const password = fieldText(form, "password");
  const terms = fieldText(form, "terms");

  const errors: Record<string, string> = {};
  if (name.length < 3 || name.split(/\s+/).length < 2) errors.name = "Ad ve soyadını gir.";
  if (!EMAIL_PATTERN.test(email)) errors.email = "Geçerli bir e-posta adresi gir.";
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (!/^0?5\d{9}$/.test(digits)) errors.phone = "Geçerli bir telefon numarası gir.";
  }
  if (password.length < 8) errors.password = "Şifre en az 8 karakter olmalı.";
  if (terms !== "true") errors.terms = "Koşulları kabul etmelisin.";

  const expertData: {
    category: string;
    expertise: string;
    tcNo: string;
    school: string;
    experience: string;
    document: File | null;
  } = { category: "", expertise: "", tcNo: "", school: "", experience: "", document: null };

  if (role === "expert") {
    expertData.category = fieldText(form, "category");
    expertData.expertise = fieldText(form, "expertise");
    expertData.tcNo = formatTcInput(fieldText(form, "tcNo"));
    expertData.school = fieldText(form, "school");
    expertData.experience = fieldText(form, "experience");
    const file = form.get("document");
    expertData.document = file instanceof File ? file : null;

    if (!categories.some((item) => item.slug === expertData.category)) {
      errors.category = "Geçerli bir kategori seç.";
    }
    if (expertData.expertise.length < 2) errors.expertise = "Uzmanlık alanını yaz.";
    if (!isValidTcKimlik(expertData.tcNo)) {
      errors.tcNo = "Geçerli bir T.C. kimlik numarası gir.";
    }
    if (expertData.school.length < 2) errors.school = "Mezuniyet/belge bilgisini gir.";
    const doc = expertData.document;
    if (!doc) {
      errors.document = "Eğitim belgeni veya sertifikanı seç.";
    } else {
      if (!DOC_TYPES[doc.type]) {
        errors.document = "Yalnızca PDF, JPG, PNG veya WEBP yükleyebilirsin.";
      } else if (doc.size > DOC_MAX_BYTES) {
        errors.document = "Belge en fazla 5 MB olabilir.";
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, error: "validation_failed", errors }, { status: 400 });
  }

  if (await findUserByEmail(email)) {
    return NextResponse.json(
      { ok: false, error: "email_taken", message: "Bu e-posta adresiyle bir hesap zaten var." },
      { status: 409 }
    );
  }

  const userId = randomUUID();
  const createdAt = nowIso();

  try {
    await dbRun(
      "INSERT INTO users (id, email, password_hash, role, name, phone, city, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      userId,
      email,
      hashPassword(password),
      role,
      name,
      phone,
      "",
      createdAt
    );

    if (role === "expert") {
      const expertId = randomUUID();
      const slug = await uniqueSlug(slugify(name));
      const tone = TONES[Math.floor(Math.random() * TONES.length)];
      await dbRun(
        `INSERT INTO experts (id, user_id, slug, title, category, location, bio, tc_no, school, experience_years, verified, tone, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, false, ?, ?)`,
        expertId,
        userId,
        slug,
        expertData.expertise,
        expertData.category,
        "Türkiye",
        "",
        expertData.tcNo,
        expertData.school,
        experienceYears(expertData.experience),
        tone,
        createdAt
      );

      const doc = expertData.document;
      if (doc && DOC_TYPES[doc.type]) {
        const docId = randomUUID();
        const fileName = `${docId}.${DOC_TYPES[doc.type].ext}`;
        const bytes = new Uint8Array(await doc.arrayBuffer());
        await dbRun(
          "INSERT INTO expert_documents (id, expert_id, file_name, original_name, mime, size, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)",
          docId,
          expertId,
          fileName,
          doc.name.slice(0, 150),
          doc.type,
          doc.size,
          createdAt
        );
        // Belge içeriği veritabanında saklanır; sunucu dosya sistemi gerektirmez.
        await dbRun(
          "INSERT INTO document_blobs (document_id, data) VALUES (?, ?)",
          docId,
          bytes
        );
      }

      await dbRun(
        "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at) VALUES (?, ?, ?, ?, 'system', false, ?)",
        randomUUID(),
        userId,
        "Uzman kaydın alındı",
        "Belgen ve bilgilerin inceleniyor. Onaylandığında profilin doğrulanmış olarak işaretlenecek.",
        createdAt
      );
    } else {
      await dbRun(
        "INSERT INTO notifications (id, user_id, title, body, kind, read, created_at) VALUES (?, ?, ?, ?, 'system', false, ?)",
        randomUUID(),
        userId,
        "UZIO'ya hoş geldin",
        "Uzmanları keşfedebilir, favorilerine ekleyebilir ve randevu oluşturabilirsin.",
        createdAt
      );
    }
  } catch (error) {
    console.error("[auth] kayıt başarısız", error);
    return jsonError(500, "register_failed", "Kayıt tamamlanamadı. Lütfen tekrar dene.");
  }

  const row = await dbGet<UserRow>("SELECT * FROM users WHERE id = ?", userId);
  if (!row) return jsonError(500, "register_failed");

  const session = await createSession(userId);
  const response = NextResponse.json({ ok: true, user: toSessionUser(row) }, { status: 201 });
  response.cookies.set({ ...sessionCookie(session.maxAge), name: SESSION_COOKIE, value: session.token });
  return response;
}
