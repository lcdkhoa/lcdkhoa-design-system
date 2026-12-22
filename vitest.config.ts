import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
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
    ],
  },
});
