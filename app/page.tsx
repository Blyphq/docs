import { SiteIdentity } from "@/app/components/seo/structured-data";
import type { Metadata } from "next";
import { BlypLandingPage } from "@/app/components/home/blyp-landing-page";

const title = "Blyp — Open-Source Logging for JavaScript & TypeScript";
const description = "Open-source logging for JavaScript and TypeScript. Capture structured logs, trace requests and inspect errors locally with Blyp. Supports Node.js, Bun and modern frameworks.";
const image = "/api/og?" + new URLSearchParams({ page: "home", title: "Blyp", description: "Open-source logging for JavaScript and TypeScript" });

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    type: "website", title, description, url: "/",
    images: [{ url: image, width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Home() {
  return <><SiteIdentity /><BlypLandingPage /></>;
}
