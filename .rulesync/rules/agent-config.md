---
root: false
targets: ["claudecode"]
description: Where agent skills, subagents, rules, and MCP configuration live.
globs:
  [
    ".rulesync/**",
    "rulesync.jsonc",
    "tooling/rulesync/**",
    ".claude/**",
    ".agents/**",
    ".codex/**",
    "AGENTS.md",
    "CLAUDE.md",
    ".mcp.json",
  ]
---

# Agent Configuration

`.rulesync/` is the only place to add or change agent configuration. RuleSync
generates the files that Claude Code and Codex read. Do not edit the generated
files directly.

| Kind of configuration | Canonical source                      | Generated files                                         |
| --------------------- | ------------------------------------- | ------------------------------------------------------- |
| Root instructions     | `.rulesync/rules/project-guidance.md` | `CLAUDE.md`, `AGENTS.md`                                |
| Area rules            | `.rulesync/rules/<name>.md`           | `.claude/rules/<name>.md`                               |
| Skills                | `.rulesync/skills/<name>/`            | `.claude/skills/<name>/`, `.agents/skills/<name>/`      |
| Subagents             | `.rulesync/subagents/<name>.md`       | `.claude/agents/<name>.md`, `.codex/agents/`            |
| MCP servers           | `.rulesync/mcp.jsonc`                 | `.mcp.json`, `.codex/config.toml`                       |
| Hooks                 | `.rulesync/hooks.jsonc`               | `hooks` in `.claude/settings.json`, `.codex/hooks.json` |

RuleSync writes only the `hooks` key of `.claude/settings.json`. Edit the
other keys, such as `permissions`, in that file directly. RuleSync replaces the
whole `hooks` key, so declare every hook in `.rulesync/hooks.jsonc`: an entry
that you write by hand in `.claude/settings.json` is lost on the next
`pnpm rulesync:generate`. Put hook scripts in `tooling/agent-hooks/` and write
them in Node.js, so that they run the same way in Claude Code and Codex on every
system. Codex runs a project hook only after you trust it with `/hooks`.

In Claude Code, the `protect-generated.mjs` hook blocks a direct edit to a
generated file. It reads the list of generated files from `managedFiles` in
`tooling/rulesync/contract.json`.

## Add or change a skill

1. Put the skill in `.rulesync/skills/<name>/`. `SKILL.md` and every supporting
   file go in that folder.
2. Write the frontmatter in RuleSync format: `name`, `description`, `targets`,
   then the target-specific fields under `claudecode:` and `codexcli:`. Codex
   needs `interface.display_name`, `interface.short_description`, and
   `policy.allow_implicit_invocation: false`.
3. Register the skill in `tooling/rulesync/contract.json` and in the
   `expectedContract` of `tooling/rulesync/runner.mjs`. Keep the two equal.
   - Add the name to `sharedSkills`, or to `claudeOnlySkills` for Claude only.
   - Add the name to `managedSkillNames` for `.agents/skills` and `.claude/skills`.
   - Add each file other than `SKILL.md` to `supportingFiles` as
     `<name>/<path>`.
4. Add the generated skill folders to `.gitattributes` as generated files.
5. Run `pnpm rulesync:generate`, then `pnpm rulesync:check` and
   `pnpm rulesync:test`.

## Add a rule or a subagent

Put a rule in `.rulesync/rules/` and a subagent in `.rulesync/subagents/`.
Add each generated path to `managedFiles` in both contract copies, then run the
same three commands.

## Skills from another repository

- Copy the files from one fixed commit, not from a branch.
- Keep the upstream license file in the skill folder.
- Copy only the files the skill needs to run. Leave out its own tests and
  fixtures.
- Change only the frontmatter to the RuleSync format. Keep the body as it is
  upstream, so that a later update is a clean copy.
- Add the canonical folder and both generated folders to `.prettierignore`,
  so that the formatter keeps the upstream bytes.
- Keep the upstream file mode. Git on Windows adds new files without the
  executable bit, so run `git update-index --chmod=+x` on each copy of an
  executable script after you stage it.
- Record the source repository, path, and commit in the pull request.
