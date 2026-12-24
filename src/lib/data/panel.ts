import type { AvatarTone } from "@/lib/types";

/* ----------------------------- Müşteri paneli ----------------------------- */

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  memberSince: string;
  tone: AvatarTone;
}

export type CustomerAppointmentStatus = "upcoming" | "completed" | "cancelled";

export interface CustomerAppointment {
  id: string;
  expertSlug: string;
  serviceSlug: string;
  date: string;
  time: string;
  durationMin: number;
  format: string;
  status: CustomerAppointmentStatus;
  price: number;
}

export interface PurchasedPackage {
  id: string;
  expertSlug: string;
  serviceSlug: string;
  totalSessions: number;
  usedSessions: number;
  purchasedAt: string;
  expiresAt: string;
}

export type NotificationKind = "appointment" | "package" | "system";

export interface CustomerNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  kind: NotificationKind;
  read: boolean;
}

export const customerProfile: CustomerProfile = {
  name: "Elif Yılmaz",
  email: "elif.yilmaz@example.com",
  phone: "0532 418 62 90",
  city: "İstanbul",
  memberSince: "Mart 2026",
  tone: "rose",
};

export const customerAppointments: CustomerAppointment[] = [
  {
    id: "a1",
    expertSlug: "selin-aydin",
    serviceSlug: "bireysel-terapi-seansi",
    date: "2026-12-26",
    time: "14:00",
    durationMin: 50,
    format: "Online",
    status: "upcoming",
    price: 900,
  },
  {
    id: "a2",
    expertSlug: "mehmet-yilmaz",
    serviceSlug: "lgs-matematik-ozel-ders",
    date: "2026-12-29",
    time: "11:00",
    durationMin: 60,
    format: "Online",
    status: "upcoming",
    price: 450,
  },
  {
    id: "a3",
    expertSlug: "ahmet-arslan",
    serviceSlug: "birebir-fitness-koclugu",
    date: "2027-01-05",
    time: "19:00",
    durationMin: 60,
    format: "Online",
    status: "upcoming",
    price: 500,
  },
  {
    id: "a4",
    expertSlug: "deniz-ozturk",
    serviceSlug: "piyano-dersi-baslangic",
    date: "2026-12-12",
    time: "17:00",
    durationMin: 45,
    format: "Online",
    status: "completed",
    price: 600,
  },
  {
    id: "a5",
    expertSlug: "zeynep-kaya",
    serviceSlug: "birebir-ingilizce-konusma-dersi",
    date: "2026-12-02",
    time: "20:00",
    durationMin: 50,
    format: "Online",
    status: "completed",
    price: 400,
  },
  {
    id: "a6",
    expertSlug: "burcu-celik",
    serviceSlug: "kariyer-yonlendirme-seansi",
    date: "2026-11-20",
    time: "15:00",
    durationMin: 60,
    format: "Online",
    status: "cancelled",
    price: 750,
  },
];

export const purchasedPackages: PurchasedPackage[] = [
  {
    id: "p1",
    expertSlug: "zeynep-kaya",
    serviceSlug: "birebir-ingilizce-konusma-dersi",
    totalSessions: 4,
    usedSessions: 1,
    purchasedAt: "2026-12-01",
    expiresAt: "2027-03-01",
  },
  {
    id: "p2",
    expertSlug: "deniz-ozturk",
    serviceSlug: "piyano-dersi-baslangic",
    totalSessions: 8,
    usedSessions: 6,
    purchasedAt: "2026-10-15",
    expiresAt: "2027-02-15",
  },
  {
    id: "p3",
    expertSlug: "mehmet-yilmaz",
    serviceSlug: "lgs-matematik-ozel-ders",
    totalSessions: 4,
    usedSessions: 0,
    purchasedAt: "2026-12-20",
    expiresAt: "2027-03-20",
  },
];

export const favoriteExpertSlugs: string[] = [
  "selin-aydin",
  "zeynep-kaya",
  "can-demir",
  "deniz-ozturk",
];

export const customerNotifications: CustomerNotification[] = [
  {
    id: "n1",
    title: "Randevun yaklaşıyor",
    body: "Selin Aydın ile 26 Aralık 14:00'teki online seansın yaklaşıyor.",
    date: "2026-12-23",
    kind: "appointment",
    read: false,
  },
  {
    id: "n2",
    title: "Paketinde seansın kaldı",
    body: "Zeynep Kaya'dan aldığın 4 seanslık pakette 3 seans hakkın bulunuyor.",
    date: "2026-12-20",
    kind: "package",
    read: false,
  },
  {
    id: "n3",
    title: "UZIO ilk sürümü yayında",
    body: "Artık uzmanları keşfedebilir, profillerini ve hizmetlerini inceleyebilirsin. Ödeme altyapısı çok yakında.",
    date: "2026-12-18",
    kind: "system",
    read: true,
  },
  {
    id: "n4",
    title: "Seans tamamlandı",
    body: "Deniz Öztürk ile piyano dersin tamamlandı. Deneyimini diğer kullanıcılarla paylaşabilirsin.",
    date: "2026-12-12",
    kind: "appointment",
    read: true,
  },
];

/* ------------------------------ Uzman paneli ------------------------------ */

export type ExpertAppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface ExpertAppointment {
  id: string;
  customerName: string;
  customerTone: AvatarTone;
  serviceSlug: string;
  date: string;
  time: string;
  status: ExpertAppointmentStatus;
  price: number;
}

export interface EarningRow {
  id: string;
  date: string;
  customerName: string;
  serviceSlug: string;
  gross: number;
}

export interface ScheduleSlot {
  time: string;
  state: "open" | "booked" | "closed";
}

export interface ScheduleDay {
  day: string;
  slots: ScheduleSlot[];
}

export const expertMonthlyStats = {
  gross: 32000,
  completed: 14,
  upcoming: 6,
  profileViews: 248,
} as const;

export const weeklyEarnings: { day: string; value: number }[] = [
  { day: "Pzt", value: 2700 },
  { day: "Salı", value: 1800 },
  { day: "Çar", value: 3600 },
  { day: "Per", value: 2700 },
  { day: "Cum", value: 4500 },
  { day: "Cmt", value: 1500 },
  { day: "Paz", value: 900 },
];

export const expertAppointments: ExpertAppointment[] = [
  {
    id: "ea1",
    customerName: "Elif Yılmaz",
    customerTone: "rose",
    serviceSlug: "bireysel-terapi-seansi",
    date: "2026-12-26",
    time: "14:00",
    status: "confirmed",
    price: 900,
  },
  {
    id: "ea2",
    customerName: "Merve Koç",
    customerTone: "emerald",
    serviceSlug: "bireysel-terapi-seansi",
    date: "2026-12-26",
    time: "16:00",
    status: "pending",
    price: 900,
  },
  {
    id: "ea3",
    customerName: "Burak Şen",
    customerTone: "sky",
    serviceSlug: "cift-terapisi",
    date: "2026-12-27",
    time: "13:00",
    status: "pending",
    price: 1500,
  },
  {
    id: "ea4",
    customerName: "Deniz Acar",
    customerTone: "amber",
    serviceSlug: "bireysel-terapi-seansi",
    date: "2026-12-23",
    time: "11:00",
    status: "completed",
    price: 900,
  },
  {
    id: "ea5",
    customerName: "Gizem Arslan",
    customerTone: "violet",
    serviceSlug: "bireysel-terapi-seansi",
    date: "2026-12-22",
    time: "15:00",
    status: "completed",
    price: 900,
  },
  {
    id: "ea6",
    customerName: "Onur Kılıç",
    customerTone: "navy",
    serviceSlug: "cift-terapisi",
    date: "2026-12-19",
    time: "17:00",
    status: "cancelled",
    price: 1500,
  },
  {
    id: "ea7",
    customerName: "Seda Yalçın",
    customerTone: "rose",
    serviceSlug: "bireysel-terapi-seansi",
    date: "2026-12-18",
    time: "10:00",
    status: "completed",
    price: 900,
  },
];

export const earningRows: EarningRow[] = [
  {
    id: "e1",
    date: "2026-12-23",
    customerName: "Deniz Acar",
    serviceSlug: "bireysel-terapi-seansi",
    gross: 900,
  },
  {
    id: "e2",
    date: "2026-12-22",
    customerName: "Gizem Arslan",
    serviceSlug: "bireysel-terapi-seansi",
    gross: 900,
  },
  {
    id: "e3",
    date: "2026-12-18",
    customerName: "Seda Yalçın",
    serviceSlug: "bireysel-terapi-seansi",
    gross: 900,
  },
  {
    id: "e4",
    date: "2026-12-15",
    customerName: "Murat Öz",
    serviceSlug: "cift-terapisi",
    gross: 1500,
  },
  {
    id: "e5",
    date: "2026-12-11",
    customerName: "Zeynep Can",
    serviceSlug: "bireysel-terapi-seansi",
    gross: 900,
  },
  {
    id: "e6",
    date: "2026-12-08",
    customerName: "Ali Vural",
    serviceSlug: "cift-terapisi",
    gross: 1500,
  },
];

export const initialSchedule: ScheduleDay[] = [
  {
    day: "Pazartesi",
    slots: [
      { time: "09:00", state: "open" },
      { time: "10:00", state: "booked" },
      { time: "11:00", state: "open" },
      { time: "13:00", state: "open" },
      { time: "14:00", state: "closed" },
      { time: "16:00", state: "open" },
    ],
  },
  {
    day: "Salı",
    slots: [
      { time: "09:00", state: "closed" },
      { time: "10:00", state: "open" },
      { time: "11:00", state: "open" },
      { time: "13:00", state: "open" },
      { time: "14:00", state: "booked" },
      { time: "16:00", state: "open" },
    ],
  },
  {
    day: "Çarşamba",
    slots: [
      { time: "09:00", state: "open" },
      { time: "10:00", state: "open" },
      { time: "11:00", state: "booked" },
      { time: "13:00", state: "closed" },
      { time: "14:00", state: "open" },
      { time: "16:00", state: "open" },
    ],
  },
  {
    day: "Perşembe",
    slots: [
      { time: "09:00", state: "closed" },
      { time: "10:00", state: "open" },
      { time: "11:00", state: "booked" },
      { time: "13:00", state: "open" },
      { time: "14:00", state: "open" },
      { time: "16:00", state: "closed" },
    ],
  },
  {
    day: "Cuma",
    slots: [
      { time: "09:00", state: "open" },
      { time: "10:00", state: "open" },
      { time: "11:00", state: "open" },
      { time: "13:00", state: "booked" },
      { time: "14:00", state: "open" },
      { time: "16:00", state: "open" },
    ],
  },
];
