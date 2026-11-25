---
root: false
targets: ["claudecode"]
description: Test placement, integration tests, stories, and device validation.
globs:
  [
    "**/*.test.ts",
    "**/*.test.tsx",
    "**/*.stories.tsx",
    "packages/testing/**",
    "packages/api/src/utils/testing.ts",
  ]
---

# Testing

Tests are the reviewer's evidence. A task without a test that exercises it has
nothing for the reviewer to check beyond "it compiles."

## Where a test goes

Before writing one, ask: **if this breaks, what is the cheapest test that turns
red?** Write it there, and only there.

| If this breaks                                      | Cheapest test                     | Layer              |
| --------------------------------------------------- | --------------------------------- | ------------------ |
| `formatPrice(0)` returns `"$NaN"`                   | call it with `0`                  | unit               |
| Any signed-in user can delete another user's record | call the procedure as a non-owner | integration        |
| A web button does not fire its handler              | click it in a story               | component (web)    |
| A mobile button does not fire its handler           | press it with RNTL                | component (mobile) |
| Sign-in does nothing in the real app                | drive the built app               | E2E — not here yet |

**Do not test the same logic at two layers.** Asserting `"$12.50"` inside a
story tests `formatPrice` through a browser: a thousand times slower for the
same information, and when it fails it says "story broke" rather than
"formatPrice cannot handle zero".

A story checks that a component renders and reacts. A unit test checks the
edge cases of the function behind it.

Skip a unit test when an integration test already covers the logic — a query
builder used by one procedure is tested by that procedure's test. Write one
when the function has edge cases the integration test would never reach.

## The one pattern

Integration tests through the tRPC caller, against a real Postgres running
in-process (PGlite). No mocks of the database, no HTTP, no browser.

The current working example is `packages/api/src/trpc.test.ts`. It constructs
an in-memory-only test router around `protectedProcedure`, verifies anonymous
callers are rejected, and reads the authenticated user from the real auth
schema. Its procedures are test fixtures, not exported application endpoints.

```ts
import { beforeEach } from "vitest";

import { resetTestDb } from "@acme/testing";

beforeEach(async () => {
  await resetTestDb();
});
```

Auth in procedure tests is a plain object built with `createTestSession(user)`.
Reuse the existing test database and session infrastructure. The authentication
integration test in `packages/auth/src/index.test.ts` uses PGlite and stubs the
email transport to verify the code, account creation, and replay protection.

In feature work, exercise ownership, persisted values, and any multi-record
transactions through the procedure that owns the rule. Apply the global utility
reuse threshold from `structure.md` when sharing test setup.

## Where tests live

| Package            | What to test                               | File                        |
| ------------------ | ------------------------------------------ | --------------------------- |
| `@acme/api`        | procedures: authz, validation, persistence | `src/router/<name>.test.ts` |
| `@acme/validators` | schema edge cases                          | `src/<name>.test.ts`        |
| `@acme/db`         | non-trivial queries and constraints        | `src/<name>.test.ts`        |

Next to the code it tests, never in a top-level `__tests__` tree.

## Rules

- **Write the failing test first.** RED before GREEN. A test that never failed
  has proven nothing.
- **Assert the observable outcome, not the call.** Check that the row is gone,
  not that a delete function was invoked.
- **Every requirement gets a test.**
- **`beforeEach(resetTestDb)`** — never rely on ordering or leftover rows.
- **No mocking the database.** PGlite is real Postgres; mocks would let broken
  SQL pass.
- **Unimplemented behavior is `it.todo(...)`**, not a skipped or missing test.
  It keeps the gap visible.

## Web UI: stories are the tests

On web there are no separate component test files. **A story is a test case**,
and `pnpm test` runs every one of them in a real browser (Chromium via
Playwright).

Two projects run in `packages/ui`:

| Project     | Runs    | Checks                                              |
| ----------- | ------- | --------------------------------------------------- |
| `unit`      | node    | every component has a sibling `.stories.tsx`        |
| `storybook` | browser | every story renders, and its `play` function passes |

So a component with no story fails the build, and a component whose story
crashes fails the build. Both are the reviewer's evidence.

```
atoms/Button.tsx  →  atoms/Button.stories.tsx
```

Cover the states a reviewer needs: default, each variant, and failure states
(disabled, invalid, empty). One story per meaningful state, not one per prop
permutation.

### Interaction tests live in the story

Use `play` rather than a separate test file:

```tsx
const SavesOnClick: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledOnce();
  },
};
```

Pass spies with `fn()` from `storybook/test` in `meta.args`, then assert on them.
Query by role and accessible name — never by class or test id.

### Storybook setup notes

- The browser project **must** include `@vitejs/plugin-react`, or JSX compiles
  to the classic runtime and every story fails with "React is not defined".
- `@vitejs/plugin-react` is pinned to v5 and `vite` to v7. Plugin v6 needs
  Vite 8 internals; Storybook 10 cannot parse JSX under Vite 8's rolldown.
- CI installs Chromium before `pnpm test`.

## Mobile UI: story for the eye, test for the behaviour

`apps/expo` runs **Jest**, not Vitest. React Native publishes Flow-typed source
and the Expo SDK's native modules have to be mocked; `jest-expo` solves both and
ships in lockstep with the SDK. Nothing else in the monorepo uses Jest.

There is no portable-stories API for React Native, so a story cannot double as
a test the way it does on web. Components take up to three files:

| File                 | Required                     | Runs        |
| -------------------- | ---------------------------- | ----------- |
| `Button.tsx`         | always                       | —           |
| `Button.stories.tsx` | always (atoms → templates)   | on a device |
| `Button.test.tsx`    | only when there is behaviour | `pnpm test` |

Write the test when the component takes a callback, renders conditionally,
holds local state, or transforms data before display. Skip it for pure
presentation — the story already shows every variant.

```tsx
import { fireEvent, render, screen } from "@testing-library/react-native";

it("ignores taps while disabled", async () => {
  const onPress = jest.fn();
  await render(<Button label="Save record" disabled onPress={onPress} />);

  await fireEvent.press(screen.getByRole("button", { name: "Save record" }));

  expect(onPress).not.toHaveBeenCalled();
});
```

- **`render` and every `fireEvent` are async in RNTL 14.** A missing `await`
  fails with "`render` function has not been called", because `screen` is only
  populated once the promise settles. This is the single most likely mistake.
- Query by role and accessible name, same as web. Never by test id.
- It renders to a JS tree, not pixels. Styling, layout and animation are
  invisible to it — those are reviewed in the story, on a device.
- The story gate is `apps/expo/src/components/design-system.test.ts`, the Jest
  twin of the `packages/ui` one.

## Mobile live visual validation

RNTL remains the cheapest test for component behavior. It cannot see pixels,
native dialogs, navigation integration, layout, animation, or a broken Metro
connection. Run the device flow for tasks that need those guarantees.

Expo UI QA uses the `mobile-mcp` server for device control.

For each such task:

1. Reuse the assigned Android emulator if it is running. Otherwise start the
   existing configured emulator using the installed Android SDK tooling and
   wait until Android finishes booting. The agent is authorized to do this
   without another permission request.
2. Use the Expo development build. Start Metro from the task's worktree on
   its assigned port if needed, then open the app and confirm it is ready.
3. Call `mobile_list_available_devices` and pass the chosen device ID to
   every later call. Use `mobile-mcp` tools to navigate, tap, type, and scroll
   through the requested flow. Group known sequences in
   `mobile_batch_commands`. Read the screen with
   `mobile_list_elements_on_screen` after actions and verify the expected
   behavior. Use `mobile_take_screenshot` only to judge visual appearance or
   for elements missing from the element list.
4. Inspect screenshots and retain them in tool-managed or temporary storage
   outside the repository. Report their locations, steps, results, and concrete
   visual observations. Retain the evidence through human review.
5. Release any remote device you allocated when finished. Preserve any
   emulator or development server that was already running for the user.

Use only tools that `mobile-mcp` actually exposes. If the server is not
connected, say so and ask the user to fix the connection. Do not treat an
unexecuted device check as a pass.

The Android emulator and Metro are shared resources. Only one live mobile task
runs at a time; unrelated API, web, and unit-test work can run in parallel.

## Commands

```bash
pnpm test                    # everything, via turbo
pnpm -F @acme/api test       # one package
pnpm -F @acme/ui test        # the web story gate + every story in Chromium
pnpm -F @acme/expo test      # the mobile story gate + RNTL tests
pnpm -F @acme/ui storybook   # the web catalog, on :6006
pnpm -F @acme/expo storybook # the mobile catalog, on a device
pnpm -F @acme/api test:watch # while implementing
```

## API test setup notes

Facts that are easy to break by accident:

- `@acme/testing` builds the schema by diffing an empty snapshot against the
  real one with `casing: "snake_case"`. That casing **must** match
  `@acme/db/client`, or columns resolve as camelCase and every query fails.
- `drizzle-kit` is loaded through `createRequire`, because its ESM build uses a
  dynamic `require` shim that Vite cannot transform.
- Vitest sets `NODE_ENV=production` so tRPC's `timingMiddleware` skips its
  random 100-500ms dev delay. Keep tests fast.
- Each test file gets its own PGlite instance (Vitest isolates modules), so
  files are parallel-safe and never share rows.

## Not here yet

- **E2E** — when journeys exist, Playwright against `apps/nextjs` (the real web
  app, not the Expo web export). Run during final implementation validation and in CI, not
  per task.
