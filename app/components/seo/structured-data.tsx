import { origin, product } from "@/lib/seo";

export function SiteIdentity() {
  const organization = { "@id": origin + "/#organization" };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { ...organization, "@type": "Organization", name: "Blyp", url: origin, sameAs: ["https://github.com/Blyphq"] },
      { "@type": "WebSite", "@id": origin + "/#website", url: origin, name: "Blyp", publisher: organization },
      {
        "@type": "SoftwareSourceCode", "@id": origin + "/#core", name: "@blyp/core",
        description: product, codeRepository: "https://github.com/Blyphq/blyp",
        programmingLanguage: ["JavaScript", "TypeScript"], license: "https://spdx.org/licenses/MIT.html",
        url: origin + "/docs", publisher: organization,
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
