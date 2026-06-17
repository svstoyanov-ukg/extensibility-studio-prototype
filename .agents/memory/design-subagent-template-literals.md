---
name: DESIGN subagent escaped template literals
description: Parallel DESIGN subagents sometimes emit literally-escaped backticks in template literals, breaking the vite babel transform even though they self-report "screenshot verified".
---

# DESIGN subagent escaped-backtick template literals

When fanning out parallel DESIGN subagents to build mockup `.tsx` files, a subagent
occasionally writes template literals with **literally escaped** backticks/dollar
signs — e.g. `` d = \`M \${x} \${y}\` `` instead of `` d = `M ${x} ${y}` ``. This
parses as `SyntaxError: Expecting Unicode escape sequence \uXXXX` in the vite
react-babel plugin and the component fails to render.

**Why it matters:** subagents report "verified via screenshot," but their own
preview can be cached/stale or they verify a different file, so a broken variant
still slips through to the canvas.

**How to apply:** after a parallel mockup fan-out, do NOT trust self-reported
verification alone. Restart the preview workflow ONCE, then `refresh_all_logs` and
scan the vite log for `Internal server error` / `SyntaxError` / the file path,
and/or re-screenshot each variant yourself before presenting. The fix is trivial:
`grep -rn '\`\|\${'` (escaped forms) in the new files and replace `\`` → `` ` ``
and `\${` → `${`.
