---
"@lcdkhoa/design-tokens": minor
"@lcdkhoa/ui": minor
---

Add floating layer tokens (`--lh-elevation-3`, `--lh-elevation-8`, `--lh-z-popup`, `--lh-z-tooltip`, `--lh-input-border`), `portalContainer` on `ModernUIProvider`, `ModernHelpTooltip`, tooltips on Copy/Share, and Step 3a form controls (`ModernField`, `ModernTextField`, `ModernCheckbox`, `ModernRadio`, `ModernRadioGroup`, `ModernToggle`, `ModernSearchBar`, `ModernDropzone`).

Bundle size note (standalone gzip measurement): `ModernCopyButton` grew from `4549 B` to `26910 B` and `ModernShareButton` grew from `4470 B` to `26849 B` because both now use `@radix-ui/react-tooltip`. In an application bundle using multiple tooltip-enabled components, `@radix-ui/react-tooltip` is shared once.
