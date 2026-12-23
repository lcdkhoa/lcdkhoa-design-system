import type { StorybookConfig } from "@storybook/react-vite";
import { scopedClassName } from "../packages/ui/scripts/css-modules";

const config: StorybookConfig = {
  stories: [
    "../packages/*/stories/**/*.stories.@(ts|tsx)",
    "../packages/ui/src/**/*.stories.@(ts|tsx)",
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  core: {
    disableTelemetry: true,
  },
  viteFinal(viteConfig) {
    return {
      ...viteConfig,
      css: {
        ...viteConfig.css,
        modules: {
          ...viteConfig.css?.modules,
          generateScopedName(name: string, filename: string) {
            const normalized = filename.replaceAll("\\", "/").split("?")[0] ?? filename;
            if (normalized.includes("/packages/ui/src/") && normalized.endsWith(".module.css")) {
              return scopedClassName(name, normalized);
            }
            return `${name}__local`;
          },
        },
      },
    };
  },
};

export default config;
