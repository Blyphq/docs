export type Logo = { name: string; src: string; tone?: "dark" | "light"; href: string };

const frameworks: Logo[] = [
  { name: "HyperJS", src: "/logos/hyperjs.svg", tone: "dark", href: "/docs/integrations/hyperjs" },
  { name: "Next.js", src: "/logos/nextjs-icon.svg", tone: "dark", href: "/docs/integrations/nextjs" },
  { name: "Hono", src: "/logos/hono.svg", href: "/docs/integrations/hono" },
  { name: "Express", src: "/logos/express.svg", tone: "dark", href: "/docs/integrations/express" },
  { name: "Fastify", src: "/logos/fastify-icon.svg", tone: "dark", href: "/docs/integrations/fastify" },
  { name: "NestJS", src: "/logos/nestjs.svg", href: "/docs/integrations/nestjs" },
  { name: "Elysia", src: "/logos/elysia-seeklogo.svg", tone: "light", href: "/docs/integrations/elysia" },
  { name: "SvelteKit", src: "/logos/svelte-icon.svg", href: "/docs/integrations/sveltekit" },
  { name: "Nuxt", src: "/logos/nuxtjs.svg", href: "/docs/integrations/nuxt" },
  { name: "Astro", src: "/logos/astro.svg", tone: "dark", href: "/docs/integrations/astro" },
  { name: "React Router", src: "/logos/reactrouter.svg", tone: "dark", href: "/docs/integrations/react-router" },
  { name: "SolidStart", src: "/logos/solidjs.svg", href: "/docs/integrations/solid-start" },
  { name: "TanStack Start", src: "/logos/tanstack-start.png", href: "/docs/integrations/tanstack-start" },
];

const platforms: Logo[] = [
  { name: "Cloudflare Workers", src: "/logos/cloudflare-workers-icon.svg", href: "/docs/integrations/workers" },
  { name: "Convex", src: "/logos/convex.svg", tone: "dark", href: "/docs/integrations/convex" },
  { name: "Expo", src: "/logos/expo-icon.svg", tone: "dark", href: "/docs/integrations/expo" },
  { name: "Farm.js", src: "/logos/farmjs.png", href: "/docs/integrations/farmjs" },
  { name: "Browser", src: "/logos/logo-dark.svg", href: "/docs/integrations/client" },
];

export const adapterCount = frameworks.length + platforms.length;
export const firstRow = frameworks;
export const secondRow: Logo[] = [
  ...platforms,
  { name: "PostHog", src: "/logos/posthog.svg", href: "/docs/connectors/posthog" },
  { name: "Sentry", src: "/logos/sentry.svg", tone: "dark", href: "/docs/connectors/sentry" },
  { name: "Better Stack", src: "/logos/better-stack.png", href: "/docs/connectors/betterstack" },
  { name: "Databuddy", src: "/logos/databuddy.svg", tone: "light", href: "/docs/connectors/databuddy" },
  { name: "Prisma", src: "/logos/prisma.svg", tone: "light", href: "/docs/database/prisma" },
  { name: "Drizzle", src: "/logos/drizzle.svg", href: "/docs/database/drizzle" },
  { name: "OpenAI", src: "/logos/openai.svg", tone: "light", href: "/docs/ai/openai-sdk" },
  { name: "Anthropic", src: "/logos/anthropic.svg", tone: "light", href: "/docs/ai/anthropic-sdk" },
];

