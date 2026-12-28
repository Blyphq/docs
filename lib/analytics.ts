type EventName =
  | "install_command_copied" | "package_manager_selected" | "studio_command_copied"
  | "installation_clicked" | "github_clicked" | "guide_install_clicked"
  | "migration_guide_clicked" | "integration_clicked" | "hyperjs_demo_clicked";

type Properties = Partial<Record<"path" | "guide" | "location" | "manager" | "integration" | "destination", string>>;

export function track(name: EventName, props: Properties) {
  const path = location.pathname;
  const guide = path.match(/^\/docs\/guides\/([\w-]+)/)?.[1];
  const analytics = (window as Window & { umami?: { track(name: string, data: Properties): void } }).umami;
  analytics?.track(name, { path, ...(guide && { guide }), ...props });
}

// Classify one anchor per click, even when the target is a nested SVG.
export function trackLink(event: MouseEvent) {
  const anchor = event.target instanceof Element && event.target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return;
  const dest = new URL(anchor.href);
  const path = dest.pathname;
  const area = anchor.closest("header,footer,nav,article,main")?.tagName.toLowerCase() ?? "body";
  const props = { location: anchor.dataset.cta ?? area };
  if (dest.hostname === "github.com") {
    track(path.endsWith("/examples/hyperjs") ? "hyperjs_demo_clicked" : "github_clicked", { ...props, destination: "github" });
  } else if (dest.origin === location.origin) {
    if (path === "/docs/installation") {
      track(location.pathname.startsWith("/docs/guides") ? "guide_install_clicked" : "installation_clicked", { ...props, destination: "installation" });
    } else if (path === "/docs/migrations" || path.startsWith("/docs/migrations/")) {
      track("migration_guide_clicked", { ...props, destination: path.split("/")[3] ?? "migrations" });
    } else if (path.startsWith("/docs/integrations/")) {
      track("integration_clicked", { ...props, integration: path.split("/")[3] });
    }
  }
}
