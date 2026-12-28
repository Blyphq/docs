export const commands = {
  npm: { install: "npm install @blyp/core", run: "npx" },
  pnpm: { install: "pnpm add @blyp/core", run: "pnpm dlx" },
  yarn: { install: "yarn add @blyp/core", run: "yarn dlx" },
  bun: { install: "bun add @blyp/core", run: "bunx" },
};
export type Manager = keyof typeof commands;
