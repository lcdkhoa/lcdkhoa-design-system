---
"@lcdkhoa/ui": minor
---

Add overlay components: `ModernMenu`, `ModernImportButton`, `ModernPopover`, `ModernSnackbar`, and `ModernLoadingOverlay`.

Add two required message keys to `ModernMessages`: `locked` and `notifications`. Apps passing a full `ModernMessages` object need both keys.

Fix touch outside dismissal on `ModernSelect` (and `ModernMenu` / `ModernDateTimePicker`) so the tap that closes a modal popup does not press the element underneath.
