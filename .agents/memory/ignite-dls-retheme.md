---
name: Ignite DLS retheme of claude-design-builder
description: Non-obvious gotchas when matching the UKG Ignite DLS Figma into the claude-design-builder artifact.
---

# UKG Ignite DLS retheme — gotchas

The `claude-design-builder` artifact is themed to UKG Ignite DLS. The full,
authoritative design-token rules live in the engraph convention
`ignite-dls-design-tokens` (run `engraph lookup artifacts/claude-design-builder`)
and in `src/index.css`. This file only records what code/convention can't tell you.

- **Figma raw frame colors ≠ brand tokens.** In the Ignite Figma file, raw fills
  like `#8629ff` (purple) and `#000000` at alpha are *spec/annotation chrome*, not
  brand. The real values come from the file's **bound variables** (UKG mode), e.g.
  `ukg_sys_color_action_high = #13352c`. Always resolve via the variables API, not
  by eyedropping frames.
  **Why:** eyedropping the Figma canvas yields annotation colors and a wrong palette.

- **Brand vs. status color split is intentional, not an oversight.** Dark-green
  `--primary` (#13352c) is brand; `emerald-*`/`amber-*` are kept ONLY for
  success/warning STATUS (badges, checkmarks, validation steppers' tinted states).
  Don't "clean up" remaining emerald into primary blindly — check it's not a status
  indicator first.

- **`src/data/mockData.ts` hex values are content, not chrome.** It holds the
  simulated end-user PTO-app theme (`primary: "#005151"`, `success: "#3AD7C5"`, …).
  These are mock *data* the prototype renders, so they intentionally do NOT use the
  builder's design tokens. Leave them.

- **Dark-mode contrast trap:** `--primary` flips to mint (`#78cfb8`) in `.dark`, so
  `bg-primary text-white` is low-contrast. Always pair `bg-primary` with
  `text-primary-foreground` (which flips to dark in dark mode), never `text-white`.
