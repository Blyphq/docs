import labels from "./navigation-labels.json";

export const origin = "https://www.blyp.dev";
export const dates: Record<string, string> = JSON.parse(process.env.BLYP_PAGE_DATES ?? "{}");
export const product = "Blyp is an open-source logging library for JavaScript and TypeScript with structured logging, request tracing, framework integrations and a local log viewer.";

function dated<T extends { url: string }>(page: T) {
  const modified = dates[page.url];
  return { ...page, lastModified: modified, lastmod: modified, agentLastModified: undefined };
}

// Small adapter for the pinned Farming Labs theme. One date source for the UI,
// Markdown, discovery indexes, HTTP headers and the existing JSON-LD block.
export const pageInfo = {
  dates, labels, dated,
  sitemapPages(pages: { url: string }[], request: Request) {
    const requestUrl = new URL(request.url);
    if (requestUrl.pathname !== "/sitemap.xml" && requestUrl.searchParams.get("format") !== "sitemap-xml") return pages;
    return [
      dated({ url: "/", title: "Blyp" }),
      dated({ url: "/docs/changelog", title: "Blyp Changelog" }),
      ...pages,
    ];
  },
  schema(route: string, json: string) {
    if (!route.startsWith("/docs/guides/")) return json;
    const article = JSON.parse(json);
    article["@type"] = "Article";
    article.author = { "@type": "Organization", "@id": origin + "/#organization", name: "Blyp", url: origin };
    return JSON.stringify(article).replace(/</g, "\\u003c");
  },
};
