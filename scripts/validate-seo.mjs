// Run against a local Cloudflare preview or set SITE_URL to the deployed site.
import { readdirSync } from "node:fs";
import { strict as assert } from "node:assert";

const base = process.env.SITE_URL ?? "http://127.0.0.1:8787";
const origin = "https://www.blyp.dev";
const errors = [];
const check = (value, message) => { if (!value) errors.push(message); };
const titles = new Map();
const incoming = new Set();
const internal = new Set();
const guides = readdirSync("app/docs", { recursive: true })
  .filter(f => /^guides(\/[^/]+)?\/page\.mdx$/.test(f))
  .map(f => "/docs/" + f.slice(0, -9));

async function read(path, headers = {}) {
  const res = await fetch(base + path, { redirect: "manual", headers, signal: AbortSignal.timeout(30000) });
  check(res.status === 200, `${path} returned ${res.status}`);
  const body = await res.text();
  check(!/1970-01-01|01 Jan 1970/.test(body + res.headers.get("last-modified")), path + " invalid date");
  return body;
}

const sitemap = await read("/sitemap.xml");
const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), m => new URL(m[1]));
assert(urls.length > 0, "No sitemap URLs");
const paths = new Set(urls.map(url => url.pathname));
check(paths.size === urls.length, "Duplicate sitemap URL");
for (const path of ["/", "/docs", "/docs/changelog", "/docs/integrations/hyperjs", ...guides]) {
  check(paths.has(path), "Missing " + path);
}
const retired = "/docs/guides/hyperjs-logging";
check(!paths.has(retired), "Retired guide in sitemap");
for (const suffix of ["", ".md"]) {
  const res = await fetch(base + retired + suffix, { redirect: "manual", signal: AbortSignal.timeout(30000) });
  const target = new URL(res.headers.get("location") ?? "", base);
  const expected = new URL("/docs/guides/monorepo" + suffix, base);
  check(res.status === 308 && target.href === expected.href, "Guide redirect " + suffix);
}
const indexes = await Promise.all(["/sitemap.md", "/docs/sitemap.md", "/.well-known/sitemap.md", "/llms.txt", "/llms-full.txt", "/docs/guides/llms.txt"].map(async path => [path, await read(path)]));
for (const [route, body] of indexes) {
  for (const path of guides) {
    if (route === "/llms.txt" && path !== "/docs/guides") continue;
    check(body.includes(path), route + " lacks " + path);
  }
}
const navigation = await fetch(base + "/mcp", {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_navigation", arguments: {} } }),
  signal: AbortSignal.timeout(30000),
});
const nav = await navigation.text();
for (const path of [...guides, "/docs/integrations/hyperjs"]) {
  check(navigation.ok && nav.includes(path), "Missing from MCP " + path);
}
for (const [query, path] of [["monorepo", "/docs/guides/monorepo"], ["HyperJS", "/docs/integrations/hyperjs"], ["Pino", "/docs/guides/pino-vs-winston-vs-blyp"]]) {
  const results = JSON.parse(await read("/api/search?query=" + query));
  check(results.some(hit => hit.url.split("#")[0] === path), "Missing search result " + path);
}

const queue = [...urls];
async function inspect() {
  while (queue.length) {
    const url = queue.shift();
    const path = url.pathname;
    check(url.href === origin + path, "Unexpected origin or parameters " + url.href);
    const html = await read(path);
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    check(title && !titles.has(title), `Title collision ${path} and ${titles.get(title)} (${title})`);
    titles.set(title, path);
    const canonicals = html.match(/<link [^>]*rel="canonical"[^>]*>/gi) ?? [];
    check(canonicals.length === 1 && canonicals[0].includes(`href="${url.href}"`), "Canonical " + path);
    check(!/<meta [^>]*name="robots"[^>]*noindex/i.test(html), "Noindex " + path);
    check((html.match(/<h1[ >]/g) ?? []).length === 1, "Expected one H1 " + path);
    const data = Array.from(html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs), m => JSON.parse(m[1]));
    if (path === "/") check(data.some(item => item["@graph"]?.some(node => node["@type"] === "SoftwareSourceCode")), "Core schema missing");
    if (path.startsWith("/docs/guides/")) check(data.length === 1 && data[0]["@type"] === "Article" && data[0].url === url.href, "Guide schema " + path);
    if (path === "/") {
      check((html.match(/<details[^>]*blyp-faq/g) ?? []).length === 14, "Missing FAQ answers");
      check(html.includes("Open-source logging for JavaScript and TypeScript"), "Missing hero");
    }
    if (guides.includes(path) || path === "/docs/integrations/hyperjs") {
      check(data.some(item => item.breadcrumb?.["@type"] === "BreadcrumbList"), "Breadcrumbs " + path);
    }
    for (const match of html.matchAll(/<a\s[^>]*?href="([^"]+)"/gi)) {
      const target = new URL(match[1], url);
      if (target.origin !== origin) continue;
      if (target.pathname !== path) incoming.add(target.pathname);
      if (target.pathname.startsWith("/docs") && !paths.has(target.pathname)) internal.add(target.pathname);
    }
    if (guides.includes(path) || path === "/docs/integrations/hyperjs") {
      const md = await read(path + ".md");
      check(md.includes("canonical_url:") && md.includes(url.href), "Markdown canonical " + path);
      const negotiated = await read(path, { Accept: "text/markdown" });
      check(negotiated.includes("canonical_url:"), "Markdown negotiation " + path);
    }
  }
}
await Promise.all([inspect(), inspect(), inspect()]);
for (const path of paths) check(incoming.has(path), "Orphan " + path);
for (const path of internal) await read(path);
if (errors.length) {
  console.error([...new Set(errors)].join("\n"));
  process.exitCode = 1;
} else console.log(`Verified ${paths.size} canonical pages, ${titles.size} unique titles and ${guides.length} guide routes.`);
