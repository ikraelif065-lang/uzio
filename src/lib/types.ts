export type CategorySlug =
  | "ozel-ders"
  | "yabanci-dil"
  | "tasarim"
  | "yazilim"
  | "kariyer"
  | "spor"
  | "muzik"
  | "danismanlik";

export type AvatarTone =
  | "navy"
  | "emerald"
  | "amber"
  | "rose"
  | "sky"
  | "violet";

export type CategoryIconName =
  | "graduation"
  | "languages"
  | "palette"
  | "code"
  | "briefcase"
  | "dumbbell"
  | "music"
  | "message";

export interface Category {
  slug: CategorySlug;
  name: string;
  shortDescription: string;
  description: string;
  icon: CategoryIconName;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  description?: string;
}

export interface EducationItem {
  school: string;
  degree: string;
  period: string;
}

export interface AvailabilitySlot {
  time: string;
  available: boolean;
}

export interface AvailabilityDay {
  day: string;
  slots: AvailabilitySlot[];
}

export interface Expert {
  slug: string;
  name: string;
  title: string;
  category: CategorySlug;
  location: string;
  tone: AvatarTone;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  verified: boolean;
  responseTime: string;
  memberSince: string;
  completedBookings: number;
  shortBio: string;
  bio: string[];
  skills: string[];
  languages: string[];
  experience: ExperienceItem[];
  education: EducationItem[];
  availability: AvailabilityDay[];
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  durationMin: number;
  sessions: number;
  price: number;
  features: string[];
  popular?: boolean;
}

export interface Service {
  slug: string;
  title: string;
  category: CategorySlug;
  expertSlug: string;
  summary: string;
  description: string[];
  durationMin: number;
  format: string;
  price: number;
  rating: number;
  reviewCount: number;
  popular?: boolean;
  includes: string[];
  packages: ServicePackage[];
}

export interface Review {
  id: string;
  expertSlug: string;
  serviceSlug?: string;
  author: string;
  tone: AvatarTone;
  rating: number;
  date: string;
  comment: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PriceRange {
  id: string;
  label: string;
  min: number;
  max: number;
}

export type SortId =
  | "recommended"
  | "rating"
  | "reviews"
  | "price-asc"
  | "price-desc";
