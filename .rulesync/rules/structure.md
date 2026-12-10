---
root: false
targets: ["claudecode"]
description: Package layout, component placement, designs, and reuse rules.
globs: ["apps/**", "packages/**"]
---

# Project Structure

## Organization Philosophy

Two frontends, one API. **Logic is shared, pixels are not.** `@acme/api`,
`@acme/db`, `@acme/validators`, and `@acme/auth` are consumed by everything;
components are written per platform because native feel is platform-specific.

```
apps/nextjs   → web, Next.js App Router
apps/expo     → mobile, NativeWind + Reanimated
packages/ui   → WEB-ONLY design system (radix, sonner, Tailwind)
packages/api  → tRPC router          packages/db        → Drizzle schema
packages/auth → better-auth          packages/validators → shared Zod schemas
packages/testing → PGlite + factories
```

## Import Direction

```
apps/*      →  @acme/api, @acme/ui, @acme/db, @acme/auth, @acme/validators
@acme/api   →  @acme/db, @acme/auth, @acme/validators
@acme/ui    →  @acme/validators only. No API calls, no database.
packages/*  →  never import from apps/*
apps/expo   →  never import @acme/ui  (radix and sonner are DOM-only)
```

`@acme/ui` containing a tRPC call or a Drizzle query is always wrong.

## Component Placement

There is no cross-platform component layer. Each platform owns a full Atomic
Design tree with identical level names:

```
packages/ui/src/          apps/expo/src/
├── atoms/                ├── app/            ← expo-router owns this
├── molecules/            ├── components/
├── organisms/            │   ├── atoms/
├── templates/            │   ├── molecules/
├── pages/                │   ├── organisms/
├── context/              │   ├── templates/
├── hooks/                │   ├── pages/
├── utils/                │   └── assets/
├── config/               ├── context/
├── lib/                  ├── hooks/
└── assets/               ├── utils/
                          ├── config/
                          └── lib/
```

The atomic levels are identical; the surrounding folders are not. `packages/ui`
_is_ the design system, so its hooks and utils sit beside its atoms. An app's
`context/`, `hooks/`, `utils/`, `config/` and `lib/` are app-wide — the tRPC
client and the session store are not component utilities — so they live at
`src/` level and `components/` holds only components.

- Never invent additional top-level UI folders.
- Every UI module is a component, context, hook, utility, config, lib module, or
  asset.
- **Never create route-local `_components/` or `components/` folders.** Web
  app-only components — those depending on Next-specific APIs — go in the single
  root `apps/nextjs/src/app/_components/`, using the same Atomic subfolders, and
  only after ruling out `packages/ui`.

## Every Component Has a Story

A component in `atoms/`, `molecules/`, `organisms/` or `templates/` ships with a
sibling story in the same commit:

```
atoms/Button.tsx        atoms/Button.stories.tsx
molecules/CommentCard.tsx   molecules/CommentCard.stories.tsx
```

This is **enforced**, not advised, on both platforms — `packages/ui/src/design-system.test.ts`
and `apps/expo/src/components/design-system.test.ts` fail `pnpm test` when a
component has no story. It is not optional work and cannot be deferred to a
later task.

Mobile components take a third file when they have behaviour to assert:

```
atoms/Button.tsx   atoms/Button.stories.tsx   atoms/Button.test.tsx
```

On Expo, each atom has its own folder named after the component. The folder
holds the component, its story, its test, and its helpers:

```
apps/expo/src/components/atoms/Button/
  Button.tsx  Button.stories.tsx  Button.test.tsx
```

Import an Expo atom by its file, for example `../atoms/Button/Button`. Do not
add `index.ts` re-export files.

On web a story _is_ the test — `@storybook/addon-vitest` runs it. React Native
has no portable-stories API, so the two cannot be folded together. Write the
test when the component takes a callback, renders conditionally, holds local
state, or transforms data before display. Skip it for pure presentation: the
story already shows every variant, and a test that renders a badge to assert it
rendered is noise.

Stories cover the states a reviewer needs to see: default, each variant, and
the failure states (disabled, invalid, empty). One story per meaningful state,
not one per prop permutation.

`pages/` is exempt — pages fetch data and belong to an app, not the catalog.

Why it is enforced: the catalog is how "does an atom for this already exist?"
gets answered before someone builds a duplicate, and how a human reviews a
component by looking at it rather than reading its JSX.

### Check the catalog first

Before you build or wrap a component, read the matching component directory
for existing components, props, variants, and covered states. Read the
component's stories too: they show the states that already exist.

| Platform | Read                        |
| -------- | --------------------------- |
| Web      | `packages/ui/src/`          |
| Mobile   | `apps/expo/src/components/` |

Do not skip this check. A duplicate found at review costs more than the check.

## Designs

Implement UI from the Figma designs. Record the file key, node ID, measurements,
states, and tokens you implement against in the pull request description.
Prefer existing `@acme/ui` primitives and tokens; ask the user before adding a
new design token.

## Composition Law

A component may import UI components only from levels below its own.

| Level    | May compose                            |
| -------- | -------------------------------------- |
| Atom     | Framework primitives and design tokens |
| Molecule | Atoms                                  |
| Organism | Molecules, atoms                       |
| Template | Organisms, molecules, atoms            |
| Page     | Templates, organisms, molecules, atoms |

Molecules may import sibling molecules only within the same feature — a wizard
step collection importing its own steps.

**Atoms require explicit user approval on both platforms.** If a task seems to
need a new or modified atom, stop and ask: name the atom, and explain why an
existing atom or a composition cannot do the job. Molecules and above need no
approval.

Reuse the existing web and native atoms.

Platform primitives per tree:

|                  | Web (`packages/ui`) | Native (`apps/expo`)                |
| ---------------- | ------------------- | ----------------------------------- |
| Atoms built from | Radix + Tailwind    | React Native + NativeWind           |
| Animation        | CSS / Tailwind      | Reanimated springs, gesture-handler |
| Toast / alert    | `sonner`            | in-app `ToastProvider` (`context/`) |

An `atoms/Toast.tsx` exists in both trees — `sonner` on web, our own provider on
native — so everything composed above it reads the same on either platform.

Never import radix directly from an app; never import a raw React Native
control in Expo when an atom for it exists. Go through the design system.

## Placement Test

- Design-system base control → `atoms/` — **ask first**
- Feature UI composed from atoms → `molecules/`
- Self-contained page section → `organisms/`
- Screen skeleton, no data wiring → `templates/`
- Fetches data, owns a screen → `pages/`

When unsure between atom and feature UI, choose `molecules/`.

## Thin Route Files

Route files are wiring only — resolve params, search params, session, and
server-side data prep, then render a page component with props. Never compose a
page inside a route file. Providers, contexts, and layout files are the only
permitted intermediate app layers.

```
apps/nextjs/src/app/posts/[id]/page.tsx  → resolves params, renders <PostPage />
packages/ui/src/pages/PostPage.tsx      → the actual screen
```

## Utilities and Hooks

Every folder named `utils` or `utilidades`, at any depth in any app or package,
is for reused functions. Create or extract a utility function only when it has
**more than three real call sites (at least four)**. This also applies to methods
grouped in utility objects or classes and to test utilities. Count distinct use
sites, not imports, repeated runtime calls, or anticipated future uses.

With three or fewer use sites, keep the behavior inline or as a local function
in the code that uses it. Small local repetition is preferable to unnecessary
abstractions and imports. The threshold is a minimum, not a reason by itself to
extract code. Backend endpoint logic still follows the stricter current-stage
rule under Server Code.

- Three or fewer call sites → keep it local.
- At least four call sites → may share in the owning package's `utils/`.
- Reused React hook → `hooks/`.
- App-specific hooks may stay in the app when they need app-only APIs.
- Group by concern, never one function per file. **No `helpers.ts`.**

```
utils/currency.ts      → formatPrice, parsePrice
hooks/useBreakpoint.ts → useBreakpoint, useIsMobile
```

Expo URL composition belongs in `apps/expo/src/utils/url.ts`. Export a `url`
object that groups URL-building functions, such as `url.getBaseUrl()`. Add new
URL builders only when they meet the same reuse threshold, grouping them in
that object instead of creating one utility file per URL.

API pagination utilities belong in `packages/api/src/utils/pagination.ts`.
Its `pagination` object groups pagination input, cursor handling, and page-result
construction. New functions or methods must meet the same minimum of four real
call sites; keep pagination code with fewer uses in the code that uses it.
This existing infrastructure does not authorize extracting endpoint business
rules, authorization, queries, or mutations.

A utility's unit test sits beside it: `utils/currency.ts` →
`utils/currency.test.ts`. See `testing.md` for which layer a test belongs to.

### Crossing package boundaries

**One package uses it → keep it there. A qualifying utility used by multiple
packages → move it to `@acme/utils`.** A second package alone does not justify
extraction: the function must still have at least four real call sites overall.

`@acme/utils` does not exist yet; create it when a utility meets both conditions.
It holds framework-free logic only — no React, no database, no platform APIs —
so both `packages/ui` and `apps/expo` can import it.

This comes up sooner than expected. `formatPrice` belongs to the web UI, the
mobile UI, and eventually receipt emails on the server. There is no shared home
for it today: `packages/ui` is web-only so Expo cannot import it,
`packages/validators` is for Zod schemas, and nothing may import from
`packages/api`. Once the function meets the reuse threshold, share it there
instead of maintaining separate copies that can drift.

## Server Code

- New procedure → `packages/api/src/router/<name>.ts`, registered in `root.ts`
- Use `get`, `list`, `listBy{Relation}Id`, `search`, `create`, `update`, and
  `delete`; another name needs the strict-necessity justification in `api.md`.
- Keep endpoint business rules, authorization, queries, and writes in the
  corresponding endpoint. Do not create backend utility/helper files, services,
  repositories, or generic query/CRUD wrappers for this logic, even when reused.
  Defer optimization and extraction until a later review.
- New table → `packages/db/src/schema.ts` (never edit `auth-schema.ts`, it is
  generated)
- Shared validation → `packages/validators`; insert schemas may stay in
  `@acme/db/schema` via `drizzle-zod`
- Tests live beside the code they test

## Avoid Unnecessary Abstractions

Keep single-use behavior inline. Extract only for genuine reuse or a real
lower-level UI concept. Utility functions need at least four real call sites,
as required above. Never wrap a component just to rename or slightly configure
it. One-component-per-file is not permission to invent components.
The backend endpoint rule above takes precedence over general reuse guidance:
repetition alone does not authorize extracting endpoint logic in this stage.
