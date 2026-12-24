import type { Metadata } from "next";
import { CustomerPanel } from "@/components/panels/CustomerPanel";

export const metadata: Metadata = {
  title: "Müşteri paneli",
  description:
    "Randevularını, satın aldığın paketleri, favori uzmanlarını ve bildirimlerini tek panelden takip et.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PanelimPage() {
  return <CustomerPanel />;
}
