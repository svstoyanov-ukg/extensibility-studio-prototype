---
name: Interactive prototype honest state
description: In clickable mockups, affirmations like "tested/clear/approved" must reflect live state, not constants.
---

In the `pages-flow-redesign` mockup (and similar clickable prototypes shown on the
Canvas), any reassurance UI — "Tested and clear", "all scenarios passed",
"approved", governance/lifecycle status — must be derived from real interaction
state, never from a hard-coded constant.

**Why:** These prototypes are walked through interactively by reviewers. A later
stage that asserts "all tests passed" while the user never ran a test (or saw a
failure) reads as fake and breaks the governance/lifecycle-continuity story the
demo is meant to sell. A code review flagged exactly this: the publish stage's
"Tested and clear" banner was static MOCK_DATA, disconnected from the Test stage.

**How to apply:** Persist cross-stage evidence in the shared builder context (e.g.
a `testRun` record), write to it from the stage that produces the evidence, and
have downstream stages compute their messaging + gate primary actions (disable
publish, offer a "Go to Test" shortcut) from that state. Keep ephemeral per-run UI
in local component state, but lift anything a *later* stage must vouch for.
