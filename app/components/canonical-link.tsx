"use client";

import { useEffect } from "react";
import { trackLink } from "@/lib/analytics";
import { usePathname } from "next/navigation";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.blyp.dev"
).replace(/\/$/, "");

export function CanonicalLink() {
  useEffect(() => {
    document.addEventListener("click", trackLink, true);
    return () => document.removeEventListener("click", trackLink, true);
  }, []);
  const pathname = usePathname();
  const canonicalPath = pathname === "/" ? "" : pathname.replace(/\/$/, "");

  return <link rel="canonical" href={`${siteUrl}${canonicalPath || "/"}`} />;
}
