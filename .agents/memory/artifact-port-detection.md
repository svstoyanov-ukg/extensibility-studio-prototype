---
name: artifact port detection failure
description: Mid-session createArtifact web artifacts fail workflow port detection even though vite opens the port; remedy is a Repl restart.
---

# Symptom
A web artifact created mid-session via `createArtifact` (react-vite) fails its managed
workflow with `DIDNT_OPEN_A_PORT` / "didn't open port N", even though vite starts fine.

# What is actually happening
- Vite genuinely opens the port: logs show `VITE ready` + Local/Network URLs, and a
  manual `curl` returns HTTP 200 on `127.0.0.1:N`, `[::1]:N`, AND `localhost:N`.
- So the port is open on every interface, yet the workflow detector still reports it closed.
- Conclusion: the workflow port detector does NOT probe the socket directly. It relies on
  platform port instrumentation that only covers ports registered at **Repl bootstrap**
  (the `[[ports]]` entries in `.replit`, e.g. the artifacts that shipped with the template).
  Newly-created artifacts get an `artifact.toml` `localPort` but no `.replit [[ports]]`
  entry, so their port is never instrumented and detection never fires.

# Things that DO NOT fix it (all tried, all failed)
- Changing the port number (tried the deterministic 24033 AND standard 5000).
- Changing host binding (`0.0.0.0` IPv4-only AND `host: true` dual-stack IPv4+IPv6).
- Removing `--host` from the dev/serve scripts.
- Full artifact recreate (`rm -rf` the dir + `createArtifact`) — re-allocates the SAME
  deterministic localPort for a given slug/previewPath and reproduces the failure.
- A brand-new untouched default scaffold also fails — proves it is NOT app/config code.
- `configureWorkflow` and `removeWorkflow` are both **PROHIBITED** for artifact-managed
  workflows (river `PROHIBITED_ACTION`).
- `verifyAndReplaceArtifactToml` succeeds (it takes `artifactTomlPath` + `tempFilePath`,
  both ABSOLUTE paths) but changing the port does not fix detection and does not touch
  `.replit [[ports]]`.

# Remedy
**Why:** Only a Repl restart re-reads `.replit`/artifact registration and re-instruments
ports at boot. Mid-session edits to `.replit` do not take effect until restart, and the
agent cannot trigger a Repl restart itself.
**How to apply:** If a mid-session-created web artifact's workflow reports
DIDNT_OPEN_A_PORT but the port serves 200 manually, stop thrashing on port/host/recreate.
Tell the user to restart the Repl (or roll back), then re-verify. The app code is fine.

# Harness note
Background processes (vite, pollers) are killed between/at the end of `bash` tool calls
even with `setsid`/`&`; a call that leaves a child running gets SIGTERM (exit 143) with no
output. To probe a server, fully detach, write results to a file inside the same call,
kill the child, then read the file in a SEPARATE call.
