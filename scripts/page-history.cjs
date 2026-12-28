const { execFileSync } = require("node:child_process");

// Source checkout and Worker virtual file mtimes have no editorial meaning.
// Read history once for all routes. Shallow CI clones cannot supply trustworthy dates.
module.exports = function pageHistory() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  const dates = {};
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() !== "false") return dates;
    let date;
    for (const line of git("log", "--format=@%ct", "--name-only", "--", "app/docs", "app/page.tsx", "app/components/home").split("\n")) {
      if (/^@\d+$/.test(line)) {
        date = new Date(Number(line.slice(1)) * 1000);
        continue;
      }
      if (!date || date.getUTCFullYear() < 2026) continue;
      if (line === "app/page.tsx" || line.startsWith("app/components/home/")) {
        dates["/"] ??= date.toISOString();
      } else if (line.endsWith("/page.mdx")) {
        const route = line.slice(3, -9).replace("/release-notes/", "/changelog/");
        dates[route] ??= date.toISOString();
        if (route.startsWith("/docs/changelog/")) dates["/docs/changelog"] ??= date.toISOString();
      }
    }
  } catch {
    console.warn("No Git history available. Omitting page dates.");
    return {};
  }
  return dates;
};
