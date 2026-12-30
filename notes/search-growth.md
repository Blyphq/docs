# Blyp search release and measurement

## Release order

Keep the four docs changes stacked in this order. Homepage → indexing → logging guides → integration examples. Retarget each review to the merged base before landing it. Navigation ships together with the routes it links to. Release the SDK README and metadata after the guides are public and the HyperJS release is in the target branch. Publishing an npm package, submitting to communities and merging into production each require approval.

## Where to send searchers

| Intent | Typical searches | Primary destination |
| --- | --- | --- |
| General discovery | Open source logging tools, developer logging tools, open source logging framework | Homepage and `/docs/guides/open-source-logging-tools` |
| Language | Best JavaScript and TypeScript logging libraries, TypeScript logger | `/docs/guides/javascript-typescript-logging-libraries` |
| Runtime | Node.js production logging, Bun logger, log rotation | `/docs/guides/nodejs-bun-logging` and `/docs/file-logging` |
| Framework | Next.js logging, Hono middleware, Express requests, Elysia, NestJS, Fastify, React Router, Workers, Expo, Nuxt, SvelteKit, Convex, Astro, TanStack Start, SolidStart | `/docs/integrations` and the appropriate adapter |
| HyperJS | Plugin configuration, Bun middleware, error handling, request tracing and debugging | `/docs/integrations/hyperjs` |
| Monorepo | npm workspaces, shared logger, API and worker logs | `/docs/guides/monorepo` |
| Comparison | Pino alternative, Winston alternative, Pino vs Winston, JavaScript logger comparison | `/docs/guides/pino-vs-winston-vs-blyp` and `/docs/migrations` |
| Feature | Structured JSON, error context, redaction, local viewer, AI SDK tracing, browser logs, OTLP, database and S3 | `/docs/structured-logs`, `/docs/cli`, `/docs/ai`, `/docs/integrations/client`, `/docs/connectors/otlp`, `/docs/database` and `/docs/s3` |

## Pre-release evidence

On 2026-12-28 the production sitemap contained 109 URLs. All returned 200 with self-referencing canonicals. All 109 had epoch dates, only 95 distinct titles appeared, and the homepage and changelog index were absent. The initial 107-page audit predates this crawl. A local preview can verify implementation. Indexing and rankings require production measurements.

- Run `pnpm check:examples` and `node scripts/validate-guide-examples.mjs` with Node 24 and Bun on PATH.
- In the v0.1.42 SDK checkout use Bun 1.5 or later. Run `bun install --frozen-lockfile` and `bun run build` at the root. Repeat in `examples/hyperjs`, then run `bun run typecheck` and `bun run test` there. From this docs checkout run `node scripts/check-hyperjs.mjs /path/to/blyp/examples/hyperjs` to test the integration reference and 14 SDK scenarios on isolated loopback servers.
- With full Git history, run `pnpm build:cloudflare` and run a local Wrangler preview. Use `SITE_URL=http://127.0.0.1:8787 node scripts/validate-seo.mjs`. Check light and dark modes at 375, 768 and 1440 px. Check focus order, reduced motion, Studio, menu, mobile tables, install selection, copy denial and success. Check the card image, apex redirect and real-device layout.
- After release run `SITE_URL=https://www.blyp.dev node scripts/validate-seo.mjs`. Inspect the homepage, guide directory, new guides and HyperJS reference in Search Console. Submit `https://www.blyp.dev/sitemap.xml` only after production contains the new routes. Monitor indexing reasons and canonical selection separately from HTTP availability.

## Baseline and follow-up

For a 2026-12-28 cutoff the previous 28 complete calendar days are November 30 through December 27. Recompute relative to actual release. Use complete data in the same reporting timezone for both windows. Record data lag. Take another snapshot after 28 full post-launch days excluding deployment day, then after 8–12 weeks. Keep private exports outside the repository.

1. In Search Console select Web. Save site totals, indexed page count, query rows and landing page rows separately. Split queries by case-insensitive `blyp` and its exclusion. For a query-only Search Analytics JSON export run `node scripts/search-report.mjs /private/queries.json > /private/segments.csv`. The non-branded subtotal includes each segment exactly once. A query with multiple intents goes to the first applicable segment in script order. Report clicks, impressions, overall CTR, impression-weighted position and the count of visible queries. Omitted and anonymized queries can make query totals smaller than site totals.
2. Group landing pages by guides, integrations, migrations and other. Track each adapter separately from the monorepo guide. Use a separate query/page export to find non-branded pages earning impressions. Compare clicks and CTR at similar positions and devices before changing titles.
3. In Umami segment organic entrances by landing path and search referrer. Use sessions with `installation_clicked`, `guide_install_clicked` or `install_command_copied` divided by organic landing sessions for installation intent. Count sessions once. Track copies separately from installation visits and completed installs. Check `package_manager_selected`, `studio_command_copied`, `migration_guide_clicked`, `integration_clicked`, `github_clicked` and `hyperjs_demo_clicked` by CTA location. Mark pre-instrumentation events unavailable. Never interpret missing data as zero.
4. Run `node scripts/search-report.mjs --prompts > /private/visibility.csv` for 108 blank observations. Use one fresh search-enabled session per row, fixed locale, same engine settings and the exact prompt. Record date, mention, direct Blyp citation, source URLs, competitors and accuracy against the linked docs. Mark unavailable answers separately. Compare mention, direct citation and correct-description rates using completed runs per engine and prompt as denominators. Three runs give directional evidence only.

## Distribution drafts awaiting approval

**HyperJS ecosystem entry**

[Blyp for HyperJS](https://www.blyp.dev/docs/integrations/hyperjs) adds a typed logger to Hyper on Bun. Install `@blyp/core`, register the root plugin and use the response trace ID to find your handler events. The [request checks](https://www.blyp.dev/docs/integrations/hyperjs#check-a-trace) cover a successful order lookup, a filtered health check and a missing route.

**Developer directory entry**

[Blyp Core](https://github.com/Blyphq/blyp) is an MIT-licensed logging library for JavaScript and TypeScript on Node.js and Bun. It groups application events by request, integrates with server frameworks and writes local logs you can inspect with Blyp Studio. [Compare logging libraries](https://www.blyp.dev/docs/guides/javascript-typescript-logging-libraries).

**Hono community example**

Our team maintains Blyp. We put together a [Hono middleware example](https://www.blyp.dev/docs/integrations/hono) that connects the trace header on a response to a message written inside the handler. Try one GET and one thrown error, then compare the two request records locally.

## Decide what to write next

Review impressions and installation intent before adding URLs. For repeated requests around a framework, build one workflow around a real failure, starting with Next.js, Hono, Express, Elysia, Workers, Convex or Expo. For feature queries, test a rotation, redaction, R2, OTLP, AI SDK or browser correlation tutorial. Split Pino, Winston, LogTape or LogLayer into a separate comparison only with a distinct experiment. If developers need to inspect their own data, evaluate a local-only NDJSON viewer, formatter, redaction playground, HTTP analyzer or storage calculator before building a service. Publish speed claims only with comparable settings, pinned versions, hardware and repeatable measurements.
