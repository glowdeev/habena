---
root: false
targets: ["claudecode"]
description: Technology stack, conventions that bite, and development commands.
---

# Technology Stack

## Architecture

A pnpm + Turborepo monorepo built on create-t3-turbo. One typed API is shared by
a web app and a mobile app; the type flows from the database schema to the
client without a codegen step.

```
apps/nextjs        apps/expo
        \             /
         @acme/api   (tRPC v11)
              |
         @acme/db    (Drizzle → Postgres)
```

The API is a library, not a service. Next.js mounts it at
`/api/trpc/...`; Expo consumes that endpoint over HTTP. There is no separate
backend service to deploy.

## Core Technologies

- **Language**: TypeScript 5.9, ESM only (`"type": "module"` everywhere)
- **Runtime**: Node `^22.21.0 || ^24.0.0`
- **Package manager**: pnpm `10.19.0` — pinned via `packageManager`
- **Build orchestration**: Turborepo 2.10
- **Database**: Postgres via Drizzle ORM 0.45 (`postgres` / postgres-js driver)
- **API**: tRPC v11 with superjson
- **Auth**: better-auth 1.6 (+ `@better-auth/expo`)
- **Validation**: Zod v4
- **Styling**: Tailwind v4 over one shared theme; web primitives in `@acme/ui`
- **Mobile UI**: NativeWind + Reanimated (with `react-native-worklets`) and
  `react-native-gesture-handler`; generated `react-native-svg`
  icons, `expo-blur` for frosted surfaces — native dependencies pinned through the
  `expo57` catalog

## Conventions That Bite

Non-obvious rules. Getting these wrong produces confusing failures.

**Zod is imported from `zod/v4`, not `zod`.**

```ts
import { z } from "zod/v4";
```

**Dependency versions come from the pnpm catalog.** Never pin a version in a
package that the catalog already defines — add it to `pnpm-workspace.yaml`
instead:

```jsonc
"zod": "catalog:"              // shared version
"@types/react": "catalog:react19"  // named catalog
```

**Drizzle uses `casing: "snake_case"`.** TypeScript columns are camelCase and
the database columns are snake_case. Any new Drizzle client must set the same
casing or every query fails on unknown columns.

**Schema changes ship via `drizzle-kit push`, not migrations.** There is no
migrations folder. `pnpm db:push` applies `packages/db/src/schema.ts` directly.

**Auth tables are generated.** `packages/db/src/auth-schema.ts` comes from
`pnpm auth:generate`. Do not hand-edit it.

## Development Standards

### Type Safety

`strict: true` **and `noUncheckedIndexedAccess: true`**. Indexing an array
yields `T | undefined`, so this does not compile:

```ts
const [row] = await db.insert(user).values({ ... }).returning();
return row;                            // Type 'T | undefined'
```

Non-null assertions are banned by lint (`@typescript-eslint/no-non-null-assertion`).
Guard explicitly:

```ts
if (!row) throw new Error("insert returned no row");
return row;
```

### Code Quality

- ESLint 9 flat config, run with `--flag unstable_native_nodejs_ts_config`
- Prettier with import sorting and Tailwind class sorting; never hand-format
- CI runs lint, format, typecheck, and test on every PR

### Testing

Vitest, integration-first, through the tRPC caller against in-process Postgres.
See `testing.md` — it is the authority; do not restate its rules here.

### Mobile styling and animation

Use `react-native-reanimated` for UI animations in `apps/expo`, including
entering and exiting transitions, layout changes, and gesture-driven animations.

Use NativeWind `className` for mobile styling, including stories. Use `style`,
`StyleSheet.create`, or equivalent style props only after verifying that the
required style or effect cannot be achieved with NativeWind classes.
Use the generated theme utilities for token values and complete conditional
class names for finite variants. Static alignment, spacing, dimensions, colors,
font sizes, and line heights belong in classes, not JavaScript style objects.
Use `contentContainerClassName` for scroll content and expose class-name props
on composed components when callers need to style them.

Before using `style`, check the installed NativeWind version's existing
utilities, token classes, arbitrary values, variants, and supported component
interop. Verify the actual limitation in the installed implementation or with
a focused reproduction. Uncertainty, convenience, or familiarity with `style`
does not satisfy this requirement.

Runtime measurements, safe-area insets, animations, native-only properties,
and third-party components are not automatic exceptions. Neither is a value
read from a token or selected from a finite set. Do not build class names by
interpolating runtime values. Only after confirming that classes cannot
produce the required result may the unsupported properties remain in `style`.
Document each exception with a brief comment naming the verified limitation.
During review, verify that evidence and check that moving styles preserves
precedence, theme behavior, and the rendered layout.

## Three Databases

| Context    | Database                         | Lifetime                   |
| ---------- | -------------------------------- | -------------------------- |
| Tests      | PGlite, in-process               | per test file, thrown away |
| Local dev  | Docker Postgres on `:5435`       | persistent volume          |
| Production | Configured PostgreSQL deployment | —                          |

Apps always run on the host; only Postgres runs
in Docker. Expo needs Metro talking to a device, and containerising Next.js
costs fast refresh for nothing.

**`pnpm db:push` writes to whatever `POSTGRES_URL` points at.** Check it before
running against a `.env` you did not just edit.

## Development Environment

```bash
pnpm db:up            # start local Postgres (docker compose)
pnpm dev              # all apps
pnpm dev:next         # nextjs only
pnpm test             # vitest — needs no database and no .env
pnpm typecheck
pnpm lint             # pnpm lint:fix to autofix
pnpm format:fix
pnpm db:push          # apply schema changes to POSTGRES_URL
pnpm db:studio
pnpm db:reset         # destroy the local volume and start clean
pnpm auth:generate    # regenerate auth-schema.ts
```

`.env` is required for anything touching the database — copy `.env.example`,
which defaults to the local Docker instance. Tests are the exception: they need
no environment at all.

**In a linked worktree, copy `.env` from the main worktree.** A new worktree
has no `.env`, because Git ignores it. The main worktree is the first entry of
`git worktree list`. Copy the file instead of creating a new one:

```bash
main="$(git worktree list --porcelain | head -1 | sed 's/^worktree //')"
cp "$main/.env" .env
```

Copy the file; do not print or read its contents, and never commit it. If the
main worktree has no `.env`, fall back to `.env.example`. Check `POSTGRES_URL`
in the copy before you run `pnpm db:push`.

## Key Technical Decisions

**tRPC over REST/GraphQL** — end-to-end types with no schema duplication and no
codegen. The cost is that clients are TypeScript-only, which is fine for both
first-party apps.

**Drizzle over Prisma** — SQL-shaped queries, no engine binary, and the schema
is plain TypeScript that `drizzle-zod` derives validators from.

**better-auth over a hosted provider** — sessions live in our own Postgres, so
`ctx.session` is a database row rather than a remote call, and tests can build
one as a plain object.

**Two frontends, one API** — `apps/nextjs` imports `@acme/api` directly for
server-side calls; `apps/expo` talks to it over HTTP and imports only its types.

**Components are platform-specific; design tokens are shared.** Web uses
`@acme/ui`; Expo keeps its native atoms and icons in `src/components/`.
Both app entry routes are intentionally blank. Reuse the existing atoms and
stories; a blank route does not mean that the component library is missing.
Future components follow `structure.md`.

`tooling/tailwind/figma-variables.json` is the local source for token names,
aliases, and Light/Dark values. Its generator produces `global.css`
(`@acme/tailwind-config/global`) for both apps and `tokens.ts`
(`@acme/tailwind-config/tokens`) for native APIs. Tests detect snapshot drift;
there is no manually maintained mobile token copy. Web-only compatibility
aliases live in `web.css`. Both apps use the bundled Plus Jakarta Sans fonts,
through CSS on web and the expo-font plugin on native. See the
[theme README](../../tooling/tailwind/README.md) for utility naming and modes.

**Authentication** uses Better Auth with email and password, which is the
starting point of the template. Add providers and plugins in
`packages/auth/src/index.ts`, then run `pnpm auth:generate`. Expo uses encrypted
SecureStore storage for the session cookie. Configure `AUTH_SECRET` and
`AUTH_URL` on the server. Mobile uses the `acme` scheme and
`EXPO_PUBLIC_API_URL` to reach Next.js. The local Docker
project is `acme-app`, the database is `acme_app`, and the port is 5435.

**Mobile needs a development build, not Expo Go** — `expo-dev-client` is a
direct dependency and `eas.json`'s `development` profile sets
`developmentClient: true`. The requirement rests on the native surface as a
whole rather than on any one library: `react-native-gesture-handler`,
`react-native-reanimated` (with `react-native-worklets`), `react-native-svg` and
`expo-blur` all ship iOS and Android sources, so changing that set means
`expo prebuild` + `expo run:ios`, not a bundle reload.

## Agent configuration

`.rulesync/` and `rulesync.jsonc` are canonical. The pinned RuleSync runner
owns the generated Codex/Claude instructions, `.claude/rules/`, and MCP
configuration. Do not hand-edit generated files. Each new file in
`.rulesync/rules/` must also be listed in the runner's `managedFiles`
(`tooling/rulesync/contract.json` and `runner.mjs`).

```sh
pnpm rulesync:preview  # inspect generated changes without applying them
pnpm rulesync:generate # generate the owned files from canonical sources
pnpm rulesync:test     # validate ownership and workflow behavior
pnpm rulesync:check    # detect drift in committed generated files
```
