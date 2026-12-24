import type { Metadata } from "next";
import { MarketingDashboard } from "@/components/admin/MarketingDashboard";

export const metadata: Metadata = {
  title: "Pazarlama ve Büyüme",
  description: "UZIO yönetim paneli: analitik, kampanyalar ve referans yönetimi.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminMarketingPage() {
  return (
    <main id="main-content" className="flex-1">
      <MarketingDashboard />
    </main>
  );
}
