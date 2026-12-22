# API

`src/root.ts` mounts one router per entity from `src/router/`. The template
ships with no router: add `src/router/<entity>.ts`, export `<entity>Router`, and
mount it in `src/root.ts` under the same singular name. Each router has a
sibling integration test that uses the tRPC caller and PGlite.

`src/trpc.ts` creates the request context, `publicProcedure`, and
`protectedProcedure`. `src/trpc.test.ts` is the working example of an
integration test: it rejects an anonymous caller and reads the signed-in user
from the database.

`src/utils/pagination.ts` holds the shared pagination input, cursor handling,
and page-result construction for `list` and `search` procedures.

## Browser documentation

Run `pnpm dev:next` from the repository root, then open
[http://localhost:3000/api-docs](http://localhost:3000/api-docs). Scalar groups
the procedures by router and shows their input and response types, request
examples, and an interactive HTTP client. Use the actual server port if 3000
is already occupied.

The OpenAPI document is generated from `src/root.ts` before Next.js starts.
After changing the API, run `pnpm api:docs` and reload the page. The generated
file is `apps/nextjs/.generated/openapi.json`; it is ignored by Git and served
at `/api/openapi`. Both documentation routes return 404 outside development.
Generation needs installed workspace dependencies and their type declarations
(built by `pnpm dev:next`), but does not need a database connection.

Requests use the existing `/api/trpc` endpoint and its normal authorization.
The browser uses its same-origin session for protected procedures. Test requests
execute real operations against the configured database, including mutations.
The Scalar browser bundle is loaded from a pinned CDN URL and needs internet.

The generator is pinned to `@trpc/openapi` 11.18.0-alpha to match the server.
It infers TypeScript contracts; Zod refinements and business permissions remain
enforced by the API. The generation script adapts the document to SuperJSON:
inputs use `{ "json": { ... } }`, successful responses use `result.data.json`,
and errors use `error.json`. Date inputs also need SuperJSON `meta.values`
annotations, as shown in the documentation. The normal tRPC client handles this
serialization automatically.

Better Auth serves the authentication endpoints under `/api/auth`. The
documentation includes `POST /api/auth/sign-in/email` as the example. It uses
plain JSON, not SuperJSON.

## API contract

Use `get`, `list`, `listBy{Relation}Id`, `search`, `create`, `update`, and `delete`.
The procedure definitions in `src/router/` provide the typed input and output
contracts. Lists use opaque cursors and a maximum page size of 100. Private
queries bind pagination to the caller's scope and filters. Inputs reject unknown
fields, and updates require an editable value.
