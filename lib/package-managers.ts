export const commands = {
  npm: { install: "npm install @blyp/core@latest", run: "npx" },
  pnpm: { install: "pnpm add @blyp/core@latest", run: "pnpm dlx" },
  yarn: { install: "yarn add @blyp/core@latest", run: "yarn dlx" },
  bun: { install: "bun add @blyp/core@latest", run: "bunx" },
};
export type Manager = keyof typeof commands;
