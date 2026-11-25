---
root: false
targets: ["claudecode"]
description: MCP server usage for design, device QA, and agent memory.
globs: ["apps/**", "packages/**"]
---

# MCP usage

Servers are declared per-project in `.mcp.json` (Claude Code) and
`.codex/config.toml` (Codex). Both are committed — every worktree gets them.
The project uses four servers: `figma`, `higgsfield`, `mobile-mcp`, and
`rsc-brain`. Do not add or rely on other servers in project rules.

## When to use design tools

Figma and Higgsfield are design tools. Use them to work out the design before
implementation. Once a design or asset is decided, implementation uses the
recorded details and the committed files. `mobile-mcp` is an inspection tool,
and `rsc-brain` is agent memory; use them whenever a task needs them.

Why: design generation is not deterministic. Calling it again while fixing code
can produce a _different artifact_, and then a code defect is hard to tell from
a changed asset. Interactive-auth servers (Figma) are also often unavailable in
headless or parallel worktree sessions.

## Figma

- Use during design planning.
- Load the Figma-provided skills (`/figma-use`, `/figma-generate-design`, …)
  before calling its tools; do not restate that workflow here.
- For UI designs, record the file key, node ID, measurements, states, and tokens
  you implement against in the pull request description.
- Prefer existing `@acme/ui` primitives and tokens over new ones. Flag genuinely
  new tokens in the design as a decision for the human, not a silent addition.

## Higgsfield — generate images

- Use during design planning.
- **Ask before generating — generations cost credits.**
- Commit the output and mention its path in the pull request description.
  - web → `apps/nextjs/public/`
  - mobile → `apps/expo/assets/`
- Never regenerate an asset that is already committed. If it is wrong, that is
  a new design decision, not an implementation retry.

## mobile-mcp — Expo device QA

Use `mobile-mcp` for live Expo app checks on an Android emulator or a device.
It starts through `npx` and finds the Android SDK in its default location.
Follow [mobile live visual validation](./testing.md#mobile-live-visual-validation)
for the steps, readiness checks, and screenshot evidence.

## rsc-brain — agent memory

`rsc-brain` stores agent memory that persists between sessions.

- Read the relevant memory before you start a task that continues earlier work.
- Record decisions and findings that a later session needs and the repository
  does not record.
- Do not store secrets, tokens, or private customer data.

The server runs at `http://localhost:8090/mcp` only on a machine where
`rsc-brain` is installed and Docker is running. On other machines it shows as
unavailable. That is expected, not a misconfiguration. Continue the task
without it, and do not treat missing memory as a reason to stop.
