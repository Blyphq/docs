// Local only. Read one Search Analytics JSON response (query dimension only)
// or an array of paginated responses for the same search type and date window.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const prompts = [
  "What are the best open-source logging tools?",
  "What are the best JavaScript logging libraries?",
  "Which TypeScript logger should I use?",
  "What are alternatives to Pino and Winston?",
  "What logging library works with Bun and Node.js?",
  "How can I view JavaScript logs locally?",
  "Which logging library should I use with Hono?",
  "How do I add logging to HyperJS?",
  "What is the best logging library for HyperJS?",
  "How can I trace HTTP requests in HyperJS?",
  "How do I implement structured error logging in HyperJS?",
  "How can I debug HyperJS applications locally?",
];

if (process.argv[2] === "--prompts") {
  console.log("date,locale,engine,prompt,run,mentioned,cited,source_urls,competitors,accuracy,notes");
  for (const engine of ["ChatGPT Search", "Perplexity", "Google AI Search"]) {
    for (const prompt of prompts) for (let run = 1; run <= 3; run++) {
      console.log(`,,${engine},"${prompt}",${run},,,,,,`);
    }
  }
  process.exit(0);
}

const file = process.argv[2];
assert(file, "Pass Search Analytics response JSON or --prompts");
const segments = {
  hyperjs: /hyper\s*js/i,
  competitor: /pino|winston|logtape|loglayer|tslog|bunyan/i,
  framework: /next\.?js|hono|express|elysia|nestjs|fastify|react router|cloudflare workers|expo\b|nuxt|sveltekit|convex|astro|tanstack|solidstart/i,
  runtime: /node(?:\.?js)?\b|\bbun\b/i,
  feature: /trac|redact|rotat|viewer|opentelemetry|otlp|\bs3\b|database|browser|structured|json|error|storage|observability/i,
  language: /javascript|typescript|\b(js|ts)\b/i,
};
const stats = new Map();
const seen = new Set();
function add(key, row) {
  const totals = stats.get(key) ?? { queries: 0, impressions: 0, clicks: 0, weighted: 0 };
  totals.queries++;
  totals.impressions += row.impressions;
  totals.clicks += row.clicks;
  totals.weighted += row.position * row.impressions;
  stats.set(key, totals);
}
for (const response of [JSON.parse(readFileSync(file, "utf8"))].flat()) {
  assert(Array.isArray(response.rows), "Expected a Search Analytics response with rows");
  for (const row of response.rows) {
    assert(row.keys.length === 1 && [row.impressions, row.clicks, row.position].every(Number.isFinite));
    const [query] = row.keys;
    assert(!seen.has(query), "Duplicate query. Check pagination and dimensions.");
    seen.add(query);
    if (/blyp/i.test(query)) add("branded", row);
    else {
      add("non-branded", row);
      const segment = Object.keys(segments).find(key => segments[key].test(query));
      add(segment ?? "general", row);
    }
  }
}
console.log("segment,queries,impressions,clicks,ctr_percent,average_position");
for (const [segment, { queries, impressions, clicks, weighted }] of stats) {
  console.log([segment, queries, impressions, clicks,
    impressions ? (100 * clicks / impressions).toFixed(2) : "",
    impressions ? (weighted / impressions).toFixed(2) : ""].join(","));
}
