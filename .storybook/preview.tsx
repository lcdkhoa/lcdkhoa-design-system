import { useEffect } from "react";
import type { Preview } from "@storybook/react-vite";
import { SKIN_IDS } from "../packages/design-tokens/src/skins/index";
import { ModernUIProvider } from "../packages/ui/src/provider/ModernUIProvider";
import "../packages/design-tokens/dist/css/all.css";
import "./fonts.css";

const preview: Preview = {
  globalTypes: {
    skin: {
      description: "Active design token skin",
      toolbar: {
        title: "Skin",
        icon: "paintbrush",
        items: SKIN_IDS.map((id) => ({ value: id, title: id })),
        dynamicTitle: true,
      },
    },
    scheme: {
      description: "Color scheme (dark applies only to skins that define it)",
      toolbar: {
        title: "Scheme",
        icon: "contrast",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: "Document language",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "vi", title: "Tiếng Việt (vi)" },
          { value: "en", title: "English (en)" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    skin: "nha-nho",
    scheme: "light",
    locale: "vi",
  },
  parameters: {
    a11y: {
      test: "error",
    },
    layout: "fullscreen",
  },
  decorators: [
    (Story, context) => {
      const skin = String(context.globals.skin ?? "nha-nho");
      const scheme = String(context.globals.scheme ?? "light");
      const locale = (context.globals.locale === "en" ? "en" : "vi") as "vi" | "en";

      useEffect(() => {
        const root = document.documentElement;
        root.setAttribute("data-lh-skin", skin);
        root.setAttribute("data-lh-scheme", scheme);
        root.setAttribute("lang", locale);
      }, [skin, scheme, locale]);

      return (
        <ModernUIProvider locale={locale}>
          <main
            style={{
              minHeight: "100vh",
              padding: "var(--lh-page-pad)",
              background: "var(--lh-surface-page)",
              color: "var(--lh-text-primary)",
              fontFamily: "var(--font-body)",
            }}
          >
            <Story />
          </main>
        </ModernUIProvider>
      );
    },
  ],
};

export default preview;
