---
root: false
targets: ["claudecode"]
description: TypeScript and React code style rules.
globs: ["**/*.ts", "**/*.tsx"]
---

# Code Style

## Comments

One line, two at most. Explain only non-obvious constraints — a casing
requirement, a workaround, a rule that isn't visible from the code. Never
narrate what the code already says.

## Module Order

In TypeScript and TSX files, use this order:

1. Imports, including `import type`
2. All module-level `type` and `interface` declarations, grouped together
3. Runtime declarations: constants, functions, hooks, and components
4. Grouped exports, including `export type`

Types and interfaces belong immediately after the imports. This includes props,
context contracts, and derived types such as `ReturnType<typeof useCreateAppForm>`;
type references may point to declarations later in the file. Preserve initialization
dependencies between runtime declarations.

## React

Import hooks and types by name. Never use the `React.` namespace.

```tsx
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
```

```tsx
// Never
React.useState();
React.FC;
```

Props are a plain `interface` or `type`. Never `React.FC`.

## Hook Order

Inside components and custom hooks, use this order:

1. Data and context hooks, then `useState`
2. `useRef`
3. `useMemo`
4. `useCallback`
5. Derived constants and plain expressions
6. Plain functions and event handlers
7. `useEffect` and other effects
8. Final `return`

All hooks appear before any early return.

Declare plain functions and event handlers before effects. Keep functions that
do not depend on props, state, or other values from the component or custom hook
at module scope in the same file.

Respect initialization dependencies: when a hook needs a derived constant as
an input, declare that constant before the consuming hook. Do not add memoization
or duplicate calculations just to satisfy the visual order.

## Naming

| Kind                      | Convention                                | Example                      |
| ------------------------- | ----------------------------------------- | ---------------------------- |
| Exported component        | `PascalCase`                              | `CommentCard`                |
| Component file            | `PascalCase`, matching the export exactly | `CommentCard.tsx`            |
| Non-component module      | `camelCase`                               | `currency.ts`, `formHook.ts` |
| Database / external tools | `snake_case`                              | only where required          |

Never use `camelCase` filenames for components.

Multistep pages use the `Page` prefix, such as `PageAuth`. Their steps,
contexts, validator modules, and schemas include that full page name:
`StepPageAuth1`, `ContextPageAuth`, `validatorPageAuth.ts`, and `schemaPageAuth1`.
See `forms.md` for full-schema names and validation branches.

Page-owned types and interfaces include the full page name in PascalCase,
such as `PageAuthSocialProvider` and `PageAuthFormValues`. This prefix applies
only to type and interface names. Constants, state, functions, and context
members retain names such as `authDefaultValues`, `step`, `setStep`, and
`nextStep`. Keep the established `ContextPageAuthValue`,
`ProviderPageAuthProps`, schema names, and shared form-hook API from `forms.md`.

## Exports

Never inline-export a component declaration. Declare first, then a grouped
public API at the end of the file.

```tsx
interface CommentCardProps {
  title: string;
}

function CommentCard({ title }: CommentCardProps) {
  return <Text>{title}</Text>;
}

export { CommentCard };
export type { CommentCardProps };
```

Non-component modules end with one grouped `export { ... }`. Convert legacy
inline exports when you touch the file.

## One Component Per File

A component file exports exactly one component. Its props type and small
non-JSX helpers may stay in the same file. Split composite interfaces one file
per real component, at the right Atomic level.

This applies only to components that genuinely need to exist — do not create
wrapper components to satisfy the rule.

**Exception — compound primitives.** A radix-backed primitive whose parts are
meaningless alone stays in one file named after the root component:
`atoms/DropdownMenu.tsx` exports the whole `DropdownMenu*` family,
`atoms/Field.tsx` the whole `Field*` family. Splitting them would produce a
dozen files nobody imports individually. This exception covers tightly related
primitive parts; keep unrelated components in separate files.

## TypeScript

`strict` and `noUncheckedIndexedAccess` are on, and non-null assertions are
banned by lint. Guard explicitly instead:

```ts
const [row] = await db.insert(post).values(input).returning();
if (!row) throw new Error("insert returned no row");
return row;
```

Zod is imported from `zod/v4`. See `tech.md` for the rest.
