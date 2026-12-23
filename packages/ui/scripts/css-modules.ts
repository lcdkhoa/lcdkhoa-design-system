import { basename } from "node:path";

export interface CssModuleResult {
  css: string;
  classes: Record<string, string>;
}

const AT_RULE_WITH_SELECTORS = /^@(media|supports|layer|container|scope|starting-style)\b/i;

/**
 * Produces the deterministic class name `lcd-<Component>-<class>` for a CSS
 * module file. Reused by the package build and Storybook's Vite config.
 */
export function scopedClassName(name: string, filePath: string): string {
  const component = basename(filePath).replace(/\.module\.css$/, "");
  return `lcd-${component}-${name}`;
}

/**
 * Deterministic CSS Modules scoper used identically by the JS build and the
 * CSS bundle build. Turns `.foo` selectors into `.lcd-<Component>-foo`.
 */
export function transformCssModule(source: string, filePath: string): CssModuleResult {
  const classes: Record<string, string> = {};

  let out = "";
  let i = 0;
  // Stack tracks whether each open `{` block expects nested rules ("rules")
  // or CSS declarations ("decls"), or keyframes stops ("keyframes").
  const stack: Array<"rules" | "decls" | "keyframes"> = [];
  let pendingAtRule = "";

  const inRulesContext = (): boolean => {
    const top = stack[stack.length - 1];
    return top === undefined || top === "rules";
  };

  while (i < source.length) {
    const ch = source[i]!;
    const next = source[i + 1];

    // Comments
    if (ch === "/" && next === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end === -1) {
        out += source.slice(i);
        break;
      }
      out += source.slice(i, end + 2);
      i = end + 2;
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < source.length) {
        if (source[j] === "\\") {
          j += 2;
          continue;
        }
        if (source[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      out += source.slice(i, j);
      i = j;
      continue;
    }

    // Track at-rule prelude in rules context
    if (ch === "@" && inRulesContext()) {
      let j = i;
      while (j < source.length && source[j] !== "{" && source[j] !== ";") {
        j += 1;
      }
      const rule = source.slice(i, j);
      pendingAtRule = rule.trim();
      out += rule;
      i = j;
      if (source[j] === ";") {
        pendingAtRule = "";
      }
      continue;
    }

    if (ch === "{") {
      if (inRulesContext()) {
        if (pendingAtRule) {
          if (/^@keyframes\b/i.test(pendingAtRule)) {
            stack.push("keyframes");
          } else if (AT_RULE_WITH_SELECTORS.test(pendingAtRule)) {
            stack.push("rules");
          } else {
            stack.push("decls");
          }
          pendingAtRule = "";
        } else {
          stack.push("decls");
        }
      } else {
        stack.push("decls");
      }
      out += ch;
      i += 1;
      continue;
    }

    if (ch === "}") {
      stack.pop();
      pendingAtRule = "";
      out += ch;
      i += 1;
      continue;
    }

    // Unwrap `:global(...)` without scoping class selectors inside it
    if (ch === ":" && inRulesContext() && source.startsWith(":global(", i)) {
      const start = i + ":global(".length;
      let j = start;
      let depth = 1;
      while (j < source.length && depth > 0) {
        const c = source[j]!;
        if (c === "/" && source[j + 1] === "*") {
          const end = source.indexOf("*/", j + 2);
          if (end === -1) {
            throw new Error(`Unclosed comment inside :global( in ${filePath}`);
          }
          j = end + 2;
          continue;
        }
        if (c === '"' || c === "'") {
          const quote = c;
          j += 1;
          while (j < source.length) {
            if (source[j] === "\\") {
              j += 2;
              continue;
            }
            if (source[j] === quote) {
              j += 1;
              break;
            }
            j += 1;
          }
          continue;
        }
        if (c === "(") depth += 1;
        else if (c === ")") depth -= 1;
        if (depth > 0) j += 1;
      }
      if (depth !== 0) {
        throw new Error(`Unclosed :global( in ${filePath}`);
      }
      out += source.slice(start, j);
      i = j + 1;
      continue;
    }

    // Rename class selectors `.ident` only when in rules context
    if (ch === "." && inRulesContext()) {
      const rest = source.slice(i + 1);
      const match = /^([A-Za-z_-][A-Za-z0-9_-]*)/.exec(rest);
      if (match) {
        const name = match[1]!;
        const scoped = scopedClassName(name, filePath);
        classes[name] = scoped;
        out += `.${scoped}`;
        i += 1 + name.length;
        continue;
      }
    }

    out += ch;
    i += 1;
  }

  return { css: out, classes };
}
