// Check the actual published fences in an isolated project with the published
// SDK. The migration fixtures independently use the repository's older SDK.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import assert from "node:assert/strict";

const root = mkdtempSync(join(tmpdir(), "blyp-guides-"));
const run = (cmd, args, cwd = root) => execFileSync(cmd, args, {
  cwd, env: { ...process.env, NODE_ENV: "production", NO_COLOR: "1" }, encoding: "utf8",
});
try {
  writeFileSync(join(root, "package.json"), '{"private":true}');
  const packages = resolve(process.env.GUIDE_MODULES ?? join(root, "node_modules"));
  if (process.env.GUIDE_MODULES) {
    symlinkSync(packages, join(root, "node_modules"), "dir");
  } else {
    run("npm", ["install", "--legacy-peer-deps", "--no-audit", "--no-fund", "--ignore-scripts", "@blyp/core@0.1.42",
      "pino@9.14.0", "winston@3.19.0", "typescript@5.9.3", "@types/node@22"]);
  }
  for (const [name, version] of Object.entries({ "@blyp/core": "0.1.42", pino: "9.14.0", winston: "3.19.0" })) {
    assert.equal(JSON.parse(readFileSync(join(packages, name, "package.json"))).version, version);
  }
  // Exercise the workspace scripts with the same pinned SDK as the single-file examples.
  const repo = join(root, "shop");
  const guide = readFileSync("app/docs/guides/monorepo/page.mdx", "utf8");
  for (const [, path, code] of guide.matchAll(/^\*\*`([\w./-]+)`\*\*\n\n```(?:json|js)\n([\s\S]*?)^```/gm)) {
    const file = resolve(repo, path);
    assert(file.startsWith(repo + sep), path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, code);
  }
  const config = guide.match(/^```json\n(\{ "destination":.*\})\n```/m)[1];
  const scope = join(repo, "node_modules/@shop");
  mkdirSync(scope, { recursive: true });
  symlinkSync(join(repo, "packages/logging"), join(scope, "logging"), "dir");
  for (const [app, message] of [["api", "Confirmation queued"], ["worker", "Confirmation picked up"]]) {
    const dir = join(repo, "apps", app);
    writeFileSync(join(dir, "blyp.config.json"), config);
    run("npm", ["start", "--workspace=apps/" + app, "--", "job_42"], repo);
    const row = JSON.parse(readFileSync(join(dir, "logs/log.ndjson"), "utf8"));
    assert.deepEqual([row.jobId, row.service, row.message], ["job_42", app, message]);
  }
  console.log("npm workspaces", "guides/monorepo", "job_42", "OK");

  const tests = {
    "guides/open-source-logging-tools": ["ord_42"],
    "guides/javascript-typescript-logging-libraries": ["p_17", "p_17"],
    "guides/nodejs-bun-logging": ["order.lookup"],
    "guides/pino-vs-winston-vs-blyp": ["ord_402"],
    "structured-logs": ["req_008", "ord_42"],
  };
  const typed = [];
  for (const [slug, expected] of Object.entries(tests)) {
    const source = readFileSync(`app/docs/${slug}/page.mdx`, "utf8");
    const fences = [...source.matchAll(/^```(js|ts)\n([\s\S]*?)^```/gm)];
    for (const [index, marker] of expected.entries()) {
      const [, lang, code] = fences[index];
      const file = join(root, slug.split("/").pop() + index + (lang === "ts" ? ".mts" : ".mjs"));
      writeFileSync(file, code);
      if (lang === "ts") typed.push(file);
      for (const runtime of ["node", "bun"]) {
        const cwd = mkdtempSync(join(root, runtime));
        const stdout = run(runtime, [file], cwd);
        const raw = readFileSync(join(cwd, "logs/log.ndjson"), "utf8");
        assert(raw.includes(marker), slug);
        const rows = raw.trim().split("\n").map(line => JSON.parse(line));
        if (marker === "ord_402") {
          assert.deepEqual(rows.map(row => [row.status, row.level]), [[200, "info"], [402, "error"]]);
          assert.equal(rows[1].error.code, 402);
          const direct = stdout.split("\n").filter(line => line.startsWith("{")).map(line => JSON.parse(line));
          for (const status of [200, 402]) {
            assert.deepEqual(direct.filter(row => row.status === status).map(row => String(row.level)).sort(), ["30", "info"]);
          }
        }
        if (marker === "order.lookup") {
          assert.equal(rows[0].runtime, runtime);
          assert.equal(rows[0].path, "/orders/42");
          assert(!raw.includes("view=summary"));
        }
        if (marker === "req_008") assert.equal(rows[0].events[0].message, "stock reserved");
        console.log(runtime, slug, marker, "OK");
      }
    }
  }
  run(join(packages, ".bin/tsc"), ["--noEmit", "--strict", "--skipLibCheck", "--target", "ES2022", "--module", "NodeNext", ...typed]);
} finally {
  rmSync(root, { recursive: true, force: true });
}
