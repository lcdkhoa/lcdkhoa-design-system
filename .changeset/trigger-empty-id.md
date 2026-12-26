---
"@lcdkhoa/ui": patch
---

`ModernMenu` and `ModernPopover` keep their accessible name when the trigger is given an empty or undefined `id`, including when the trigger is wrapped in `ModernTooltip`.
