---
root: true
targets: ["claudecode", "codexcli"]
description: Shared project context and engineering rules.
---

# Acme

## Project context

Replace this paragraph with two or three sentences about the project: what Acme
does, who uses it, and which existing flow is the reference implementation for
new work (for example, the Expo and Next.js authentication flows as the
reference for multi-step forms). Read `.claude/rules/product.md` for the product
scope and `.claude/rules/forms.md` for the form conventions.

## Backend endpoint rules

Use only `get`, `list`, `listBy{Relation}Id`, `search`, `create`, `update`, and
`delete` by default. Add another endpoint name only when strictly necessary;
document why the standard procedures cannot safely express the operation.
Different authorization, multiple writes, or side effects do not by themselves
justify another endpoint. Keep their checks and transactions in the owning
endpoint when possible.

Do not create backend utilities, helpers, services, or repositories to extract
endpoint logic in this stage, even for repeated code. Keep business rules,
authorization checks, queries, and mutations in the corresponding endpoint.
Optimization and reuse are deferred to a later review. Existing infrastructure
and form-shared input schemas retain their established ownership; they are not
permission to introduce endpoint helper layers. See `api.md`, `structure.md`,
and `forms.md` under `.claude/rules/`.

## API documentation

When adding a router or endpoint, regenerate and verify the Scalar/OpenAPI
documentation at `/api-docs` in the same task. Changes to existing contracts,
renames, and removals require the same check. Follow the verification steps in
`.claude/rules/api.md`. The generated OpenAPI JSON stays ignored by Git.

## Utility reuse

In any folder named `utils` or `utilidades`, create or extract a utility function
only when it has more than three real call sites (at least four). This includes
methods grouped in utility objects/classes and test utilities. With three or
fewer uses, keep the code where it is used to avoid unnecessary abstractions and
imports. Hypothetical future use does not count. Follow `structure.md` and
`testing.md` under `.claude/rules/`; the stricter endpoint rule still applies.

## Area rules

The engineering rules live in `.claude/rules/`. Claude Code loads each file
automatically when it works on matching paths. Other agents must read the
matching files before they change that area:

| Area                                      | Read                                        |
| ----------------------------------------- | ------------------------------------------- |
| Any task                                  | `product.md`, `tech.md`                     |
| API routers and validators                | `api.md`, `structure.md`, `testing.md`      |
| Web or mobile UI, components, and stories | `structure.md`, `code-style.md`, `forms.md` |
| Forms and wizards                         | `forms.md`, `code-style.md`                 |
| Tests and stories                         | `testing.md`                                |
| Any TypeScript change                     | `code-style.md`                             |
| Skills, subagents, hooks, rules, and MCP  | `agent-config.md`                           |
| Figma designs and MCP servers             | `mcp.md`                                    |

## Sources of truth

- `.rulesync/` is canonical agent configuration. Generate `AGENTS.md`,
  `CLAUDE.md`, `.claude/rules/`, `.agents/`, `.claude/`, and `.codex/` through
  RuleSync; do not edit generated instructions directly. Edit the rule sources
  in `.rulesync/rules/`.
- Add every agent skill to `.rulesync/skills/`, every subagent to
  `.rulesync/subagents/`, every hook to `.rulesync/hooks.jsonc`, and MCP servers
  to `.rulesync/mcp.jsonc`. Follow `.claude/rules/agent-config.md`.

## Repository hygiene

Application images and animations belong in the application's asset
directories. Keep temporary design exports and screenshots outside the repository.
