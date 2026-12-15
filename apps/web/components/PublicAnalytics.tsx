"use client";

import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { isPublicPage, publicPageview } from "@/lib/analytics";

export function PublicAnalytics() {
  const path = usePathname();
  if (process.env.NODE_ENV !== "production" || !isPublicPage(path)) return null;
  return <Analytics beforeSend={publicPageview} />;
}
