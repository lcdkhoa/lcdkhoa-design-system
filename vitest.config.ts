import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["packages/*/src/**/*.{ts,tsx}"],
      exclude: ["**/*.stories.tsx", "**/*.d.ts"],
      reporter: ["text", "html"],
      thresholds: {
        lines: 90,
        statements: 90,
        functions: 90,
        branches: 90,
      },
    },
    projects: [
      {
        test: {
          name: "design-tokens",
          environment: "node",
          include: ["packages/design-tokens/tests/**/*.test.ts"],
        },
      },
      {
        test: {
          name: "ui",
          environment: "jsdom",
          setupFiles: ["packages/ui/tests/setup.ts"],
          include: ["packages/ui/tests/**/*.test.{ts,tsx}"],
        },
      },
      {
        test: {
          name: "scripts",
          environment: "node",
          testTimeout: 30_000,
          include: ["scripts/tests/**/*.test.ts"],
        },
      },
    ],
  },
});
