---
root: false
targets: ["claudecode"]
description: API router, procedure naming, and OpenAPI documentation rules.
globs: ["packages/api/**", "packages/validators/**"]
---

# API Naming

Use `get`, `list`, `listBy{Relation}Id`, `search`, `create`, `update`, and
`delete` by default. Add another name only when strictly necessary and record
why the standard procedures cannot safely express the operation.

## Router ownership

Each table clients address has one router in
`packages/api/src/router/<entity>.ts`. Use a singular camelCase filename and
export `<entity>Router`. Mount it under the same singular entity name in
`packages/api/src/root.ts`. Procedures omit the entity name. A comment router could
use `comment.listByPostId`, for example.

Join tables and child rows managed through a parent have no independent router.
Better Auth owns user, session, account, and verification tables under
`/api/auth`. Process routers require the same justification as a custom verb.

Keep authorization, queries, writes, business rules, and transaction logic in
the corresponding endpoint. Repeated logic may remain local. Do not introduce
backend helpers, services, repositories, generic CRUD wrappers, or query
builders that extract endpoint execution. Existing tRPC, auth, database, and
test infrastructure retain their roles.

## Queries

| Procedure            | Scope                                       | Result                                                          |
| -------------------- | ------------------------------------------- | --------------------------------------------------------------- |
| `get`                | Single ID                                   | Record or `null`                                                |
| `list`               | Browsable collection                        | `{ items, nextCursor }`                                         |
| `listBy{Relation}Id` | Required relation ID that defines the query | Array for a bounded relation, otherwise `{ items, nextCursor }` |
| `search`             | Required search query                       | `{ items, nextCursor }`                                         |

- Accept sorting and filters as inputs. Use `list` with filters for optional
  relations. Use `listByPostId` only when the post ID is required.
- Cap paginated `limit` at 100. Return `nextCursor: null` on the final page.
- Use opaque cursors with the sort value and a unique tiebreaker. The client
  passes the cursor back verbatim.
- Derive the user's permissions and ownership from the authenticated session
  and relevant database state. Apply the same visibility checks to searches.

## Mutations

- Derive editable inputs from the insert schema. Omit identity, ownership,
  timestamps, and server-controlled fields from create and update inputs
  where the server supplies them.
- Use one `update` per entity. Require an ID and at least one additional field,
  and write only provided fields. Check access before writing and return the
  updated record.
- Enforce status transitions, ownership, and related writes together in the
  owning mutation. Use a transaction when the checks and changes must succeed
  together. Define constrained values in Zod rather than accepting free strings.

Different authorization, multiple writes, and external side effects are
checks to implement within the owning endpoint. A verified external protocol
may require a distinct callback or webhook. Document what requires it.

## Input validation

Validate every procedure input with Zod. Keep endpoint-only schemas in their
router. When a client form submits a procedure input, use its exact schema in
the form and in the procedure's `.input()`. Put the shared schema in
`@acme/validators` in `validator{PageComponentName}.ts`. A multi-step form
that submits several procedures validates each payload with its procedure input
schema. See [forms](forms.md).

## Browser documentation

Adding, changing, renaming, or removing a router, procedure, or contract
requires regenerating and verifying Scalar in the same task. Before reporting
completion:

1. Build the API and its workspace declarations with
   `pnpm exec turbo run build --filter=@acme/api...`. Run `pnpm api:docs`.
2. Use `pnpm dev:next` and verify `/api/openapi` and `/api-docs` on that
   server. Inspect the affected methods, paths, inputs, responses, and auth
   requirements. Confirm removed paths are gone.
3. Update `packages/api/README.md` when readers need behavior or authorization
   details beyond the generated types.
4. Report the generation result and the procedures you inspected. Missing,
   stale, or incorrect documentation means the task is not done.

`apps/nextjs/.generated/openapi.json` is ignored. Preserve SuperJSON for tRPC
requests, responses, and errors. The authentication example uses Better Auth's
JSON endpoints and is included under its own server path in Scalar.
