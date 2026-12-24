"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/marketing/client";

export function TrackServiceView({
  serviceSlug,
  expertSlug,
  category,
}: {
  serviceSlug: string;
  expertSlug: string;
  category: string;
}) {
  useEffect(() => {
    void trackEvent("service_view", { serviceSlug, expertSlug, category });
  }, [serviceSlug, expertSlug, category]);

  return null;
}
