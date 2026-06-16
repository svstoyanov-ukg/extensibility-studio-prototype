---
name: engraph context layer
description: How to invoke engraph and where its two context layers live (commit history vs conventions)
---

# Engraph context layer

`engraph` is installed globally into the workspace npm prefix
(`/home/runner/workspace/.config/npm/node_global/bin`, already on `PATH`), so it
runs as a **bare command** — `engraph recall|lookup|graph|check`. No `npx` needed.

**Why:** the context-search/context-commit/context-add/context-verify/context-extract
skills all invoke a bare `engraph`. Earlier a session found `engraph` missing from
`PATH`, wrongly concluded it was "not installed," and fell back to reading
`.engraph/` files directly — which made committed reasoning look empty and forced
reconstructing intent from scratch. It was always reachable via `npx engraph`; a
global install fixes the bare-command assumption permanently.

**How to apply:** before any context skill, just run `engraph <cmd>`. If it ever
reports missing again, reinstall with `npm install -g engraph` (lands in the
workspace prefix, persists). Run `engraph graph` once to refresh the codegraph
before `recall`/`lookup`.

## Two distinct layers — do not confuse them
- **Temporal (`engraph recall <moduleIds>`)** — reads contextual *commit history*
  (the `intent`/`decision`/`rejected`/`constraint`/`learned` action lines in commit
  bodies). This is the layer that holds session reasoning. `git log --oneline`
  strips bodies, so use `recall`, not raw git log, to retrieve it.
- **Behavioral (`engraph lookup <moduleIds>`)** — reads *conventions & verification
  rules* from `.engraph/context/`. This is NOT built from commits; it is populated
  only by the **context-add** (manual) or **context-extract** (auto-detect) skills.
  An empty `conventions: []` just means those skills haven't been run — it is not a
  failure and does not mean commit context is missing.
