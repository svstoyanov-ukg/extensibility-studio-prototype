---
name: mockup subtree extraction
description: How to bring a whole multi-screen flow (not just one component) from a main app into the mockup-sandbox faithfully.
---
When a mockup must include a full interactive flow (e.g. a multi-stage wizard, not a single screen), extract the REAL source rather than hand-rebuilding it.

**How to apply:**
- Create a group folder under `mockup-sandbox/src/components/mockups/<group>/` with a `_shared/` subfolder. Underscore-prefixed names are excluded from the sandbox's auto-generated preview routes, so only the top-level entry file becomes a preview target.
- Copy the real files with `cp` (keeps thousands of lines out of agent context), then rewire imports with `sed`: `@/data/...`→`./...`, `../SomeContext`→`./SomeContext`. Keep `@/components/ui/*`, `@/lib/utils`, `@/hooks/*` as-is — those resolve in the sandbox.
- Recreate only the app "shell" chrome (header/stepper/provider wiring) by hand from the source; wrap the entry in the real Providers and switch views on the real context state (e.g. `builderOpen`).
- Audit leaks with `rg -o '@/[a-zA-Z0-9/_-]+'` across the group; every match must exist in the sandbox.
- To verify stages that are normally gated behind clicks (can't click in a screenshot), make a TEMP harness file (non-underscore name so it gets a preview route) that renders each stage directly inside the providers, screenshot a tall viewport, then delete it.

**Why:** Hand-coded approximations get colors/spacing/logic wrong; copying verbatim preserves fidelity and is far less context-expensive than reading every file.
