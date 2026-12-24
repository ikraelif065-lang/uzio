import type { Metadata } from "next";
import { ExpertPanel } from "@/components/panels/ExpertPanel";

export const metadata: Metadata = {
  title: "Uzman paneli",
  description:
    "Mağazanı, hizmetlerini, randevularını, takvimini ve kazançlarını tek panelden yönet.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function UzmanPaneliPage() {
  return <ExpertPanel />;
}
