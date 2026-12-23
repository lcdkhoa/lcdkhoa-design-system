"use client";

import {
  createContext,
  useContext,
  useMemo,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
  type Ref,
} from "react";
import {
  DEFAULT_MESSAGES,
  resolveLocale,
  type ModernLocale,
  type ModernMessages,
} from "./messages";

export type { ModernLocale, ModernMessages };

export type ModernLinkComponent = ComponentType<
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> }
>;

export interface ModernUIProviderProps {
  locale?: ModernLocale;
  messages?: Partial<ModernMessages>;
  LinkComponent?: ModernLinkComponent;
  portalContainer?: HTMLElement | null;
  children: ReactNode;
}

interface ModernUIContextValue {
  locale: ModernLocale;
  messages: ModernMessages;
  LinkComponent: ModernLinkComponent | "a";
  portalContainer: HTMLElement | null;
}

const DEFAULT_CONTEXT: ModernUIContextValue = {
  locale: "vi",
  messages: DEFAULT_MESSAGES.vi,
  LinkComponent: "a",
  portalContainer: null,
};

const ModernUIContext = createContext<ModernUIContextValue>(DEFAULT_CONTEXT);

export function ModernUIProvider({
  locale,
  messages,
  LinkComponent,
  portalContainer,
  children,
}: ModernUIProviderProps) {
  const parent = useContext(ModernUIContext);

  const value = useMemo<ModernUIContextValue>(() => {
    const resolvedLocale = locale !== undefined ? resolveLocale(locale) : parent.locale;
    const baseMessages =
      locale !== undefined && resolvedLocale !== parent.locale
        ? DEFAULT_MESSAGES[resolvedLocale]
        : parent.messages;

    let mergedMessages = baseMessages;
    if (messages) {
      mergedMessages = { ...baseMessages };
      for (const key of Object.keys(messages) as Array<keyof ModernMessages>) {
        const override = messages[key];
        if (override === undefined) continue;
        if (key === "dateTimePicker") {
          mergedMessages.dateTimePicker = {
            ...parent.messages.dateTimePicker,
            ...(override as ModernMessages["dateTimePicker"]),
          };
        } else {
          Object.assign(mergedMessages, { [key]: override });
        }
      }
    }

    return {
      locale: resolvedLocale,
      messages: mergedMessages,
      LinkComponent: LinkComponent ?? parent.LinkComponent,
      portalContainer: portalContainer !== undefined ? portalContainer : parent.portalContainer,
    };
  }, [locale, messages, LinkComponent, portalContainer, parent]);

  return <ModernUIContext.Provider value={value}>{children}</ModernUIContext.Provider>;
}

/**
 * Internal hook for `@lcdkhoa/ui` components. Not exported from the package.
 */
export function useModernUI(): ModernUIContextValue {
  return useContext(ModernUIContext);
}
