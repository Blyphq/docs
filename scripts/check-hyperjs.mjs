// Pass the examples/hyperjs folder of a built v0.1.42 checkout with dependencies installed.
// Only the temporary copy listens on loopback. Existing projects and log files stay intact.
import { mkdtempSync, readFileSync, writeFileSync, rmSync, symlinkSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";

assert(process.argv[2], "Pass the path to examples/hyperjs in the SDK checkout");
const demo = resolve(process.argv[2]);
const root = mkdtempSync(join(tmpdir(), "blyp-hyper-"));
const guide = readFileSync("app/docs/guides/hyperjs-logging/page.mdx", "utf8");
const example = guide.split("```ts\n")[1].split("```")[0];
const read = file => readFileSync(join(root, file), "utf8");
async function run(file, check) {
  const child = spawn("bun", ["src/" + file], { cwd: root, env: { ...process.env, PORT: "0" }, stdio: ["ignore", "pipe", "inherit"] });
  try {
    const url = await new Promise((accept, reject) => {
      const timeout = setTimeout(() => reject(Error("No listening URL")), 10000);
      child.once("exit", () => { clearTimeout(timeout); reject(Error("Server exited")); });
      child.stdout.on("data", chunk => {
        const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/);
        if (match) { clearTimeout(timeout); accept(match[0]); }
      });
    });
    const ids = new Set();
    async function request({ path, method, headers, body, status, count }) {
      const res = await fetch(url + path, {
        method, headers: { ...(body && { "content-type": "application/json" }), ...headers },
        body: JSON.stringify(body), signal: AbortSignal.timeout(5000),
      });
      const id = res.headers.get("x-blyp-trace-id");
      assert.equal(res.status, status, path);
      assert(id && !ids.has(id), path);
      ids.add(id);
      const payload = await res.text();
      if (path === "/orders/1042" && status === 200) assert.equal(JSON.parse(payload).traceId, id);
      let rows;
      for (let i = 0; i < 25; i++) {
        await sleep(50);
        rows = read("logs/log.ndjson").trim().split("\n").map(line => JSON.parse(line)).filter(row => row.traceId === id);
        if (rows.length >= count) break;
      }
      assert.equal(rows.length, count, path);
      return rows;
    }
    await check(url, request);
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const ended = once(child, "exit");
      child.kill();
      await ended;
    }
  }
}

try {
  for (const path of ["tsconfig.json", "package.json", "src"]) cpSync(join(demo, path), join(root, path), { recursive: true });
  symlinkSync(join(demo, "node_modules"), join(root, "node_modules"), "dir");
  assert.equal(JSON.parse(read("node_modules/@blyp/core/package.json")).version, "0.1.42");
  writeFileSync(join(root, "src/orders.ts"), example.replace("port: 3142", "port: 0"));
  execFileSync("bun", ["run", "typecheck"], { cwd: root, stdio: "inherit" });
  await run("orders.ts", async (_, request) => {
    const order = await request({ path: "/orders/1042", status: 200, count: 2 });
    assert(order.some(row => row.data.pickupCode === "[REDACTED]"));
    assert(order.some(row => row.data.type === "http_request"));
    const [group] = await request({ method: "POST", path: "/checkout/2", status: 201, count: 1 });
    assert.equal(group.totalCents, 2500);
    assert.equal(group.events.length, 2);
    await request({ method: "POST", path: "/checkout/0", status: 400, count: 1 });
    await request({ path: "/health", status: 200, count: 0 });
  });
  await run("server.ts", async (url, request) => {
    const scenarios = await (await fetch(url + "/demo/scenarios")).json();
    assert.equal(scenarios.length, 14);
    for (const scenario of scenarios) {
      const { name, status, count } = scenario;
      await request(scenario);
      assert(guide.includes(`| ${name} | ${status} | ${count} |`), name);
    }
  });
  console.log("Verified four tutorial requests and all 14 explorer rows.");
} finally {
  rmSync(root, { recursive: true, force: true });
}
