---
root: false
targets: ["claudecode"]
description: Form, wizard, and shared validator rules.
globs:
  [
    "packages/validators/**",
    "packages/ui/src/**",
    "apps/expo/src/context/**",
    "apps/expo/src/components/**",
  ]
---

# Forms

## Required Stack

`@tanstack/react-form` + a Zod schema. Zod v4 implements Standard Schema, so no
resolver adapter is needed — pass the schema straight to the validators.

```tsx
const form = useAppForm({
  defaultValues,
  validators: { onSubmit: formSchema },
});
```

This is the single-submit form setup. Expo wizards select an active step schema
in their context, as described below.

**Never introduce** `react-hook-form`, Formik, or `@hookform/resolvers`.

## Schemas Are Shared, Components Are Not

Form schemas live in `@acme/validators`; insert schemas may live in
`@acme/db/schema` via `drizzle-zod`.

Organize validators by the owning form page in `validator{PageComponentName}.ts`.
Keep its fields, steps, drafts, and shared submission schemas together, named
`schema{PageComponentName}` with descriptive suffixes where needed.
Schemas used only by the backend stay in their owning router.

For a form that submits one procedure input, **the schema used to validate the
submitted values must be the same object that procedure passes to `.input()`.**
For a wizard spanning multiple procedures, validate each submitted payload
with its shared endpoint input schema. Keep field and step schemas in the same
validator module so client and server rules cannot drift.

Field components are per platform (`packages/ui` for web, `apps/expo` for
native) and will not be identical. Only the schema is shared.

## Fields

Use the pre-bound components from `form.AppField`:

```tsx
<form.AppField name="email">
  {(field) => <field.TextField label="Email" />}
</form.AppField>
```

Use `useAppForm`, not raw `useForm` with hand-wired `<form.Field>`.

Field-kit components are **compound atoms** — `atoms/TextField.tsx`,
`atoms/Dropdown.tsx`. Creating or modifying one requires explicit user
approval, same as any atom. Being needed by a form is not an exemption.

## Form Composition

Web keeps its form configuration in its own `hooks/` folder:

```
packages/ui/src/hooks/formContext.ts
packages/ui/src/hooks/formHook.ts
```

- `formContext.ts` — `createFormHookContexts()`, exposing `useFieldContext` and
  `useFormContext`
- `formHook.ts` — `createFormHook()`, exposing `useAppForm` and `withForm`

They stay separate so field components and form hooks don't create circular
imports. `formHook.ts` only registers components via `fieldComponents` — never
define a component in it.

Expo keeps wizard form configuration in the owning
`Context{PageComponentName}.tsx` module. For a page named `PageAuth` that is
`apps/expo/src/context/ContextPageAuth.tsx`. It owns the TanStack contexts,
component registration, defaults, options, types, and provider. The provider
creates one form and exposes one feature-scoped tools object to the page and
steps. Do not split this into `formContext.ts`, `formHook.ts`, or feature
contracts modules. The consumer hooks read the existing form and context;
neither constructs a second wizard. Registered atoms remain independent of the
feature context. The Expo page and context layout are specified below.

There is no top-level `form/` folder.

## Form Actions

**Do not create a `SubmitButton`.** The molecule owning the form actions renders
the `Button` atom directly and wires state inline:

```tsx
<form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
  {([canSubmit, isSubmitting]) => (
    <Button
      disabled={!canSubmit}
      loading={isSubmitting}
      onPress={form.handleSubmit}
    >
      Submit
    </Button>
  )}
</form.Subscribe>
```

A component that only wraps `Button` with form subscription does not deserve to
exist. For an Expo wizard, the step's action button calls its context tools'
`nextStep` and uses `loading` and form validity to set its state.

## Multistep Wizards

### Shape

```
apps/expo/src/components/pages/PageAuth.tsx
apps/expo/src/components/organisms/StepPageAuth1.tsx
apps/expo/src/components/organisms/StepPageAuth2.tsx
apps/expo/src/context/ContextPageAuth.tsx
packages/validators/src/validatorPageAuth.ts
```

These are the files of an Expo wizard for a page named `PageAuth`. The template
ships no wizard; the paths show the layout that a new wizard follows. A web
wizard still creates its single form in its page and passes it to steps with
`withForm`.

Use the full owning page component name, including its `Page` prefix, in every
wizard name. For example, the authentication page is `PageAuth`.

| Kind                    | Pattern                           | Example                |
| ----------------------- | --------------------------------- | ---------------------- |
| Step component and file | `Step{PageComponentName}{N}`      | `StepPageAuth1.tsx`    |
| Context and file        | `Context{PageComponentName}`      | `ContextPageAuth.tsx`  |
| Validator module        | `validator{PageComponentName}.ts` | `validatorPageAuth.ts` |
| Full form schema        | `schema{PageComponentName}`       | `schemaPageAuth`       |
| Step schema             | `schema{PageComponentName}{N}`    | `schemaPageAuth1`      |

Step numbers start at `1` and match the wizard's step identifiers. Preserve
reserved or skipped numbers when renaming an existing flow. Tests and stories
use the same base filename as their component or module. Context-derived names
retain the page name too, such as `ContextPageAuthValue`, `useContextPageAuth`,
and `ProviderPageAuth`.

Each Expo step is an organism in its own file, as in `StepPageAuth1.tsx`.
Wizard chrome follows the same page name, such as `FooterPageAuth` or
`HeaderPageAuth`, when those components are needed. Never define steps inline.

### Self-contained Expo Page

The page file, such as `apps/expo/src/components/pages/PageAuth.tsx`, owns the
page boundary. The page imports its steps, reads `currentStep` from its own
context, selects the step in the page, and renders it. Keep the complete
step-to-component mapping there so the page can be understood without chasing
route-level conditionals or a separate step registry. The route only resolves
parameters and focus, passes them to the provider, and renders the page. The
page does not construct a form or duplicate navigation, validation, or
submission logic.

### One Form Instance

Create the form once: in the wizard page on web, and in the owning context provider
on Expo using the private TanStack constructor. Web steps receive it through
`withForm`; Expo steps read the existing instance with `useAppForm()` under
the provider's `<form.AppForm>`. Never create a form per step, and never pass extracted APIs
like `watch`, `setValue`, or `errors` into a step.

### Context Layout and Tools (Expo)

Structure each `Context{PageComponentName}.tsx`, such as `ContextPageAuth.tsx`,
in these ordered sections. Mark each one with an `// Interface ...` comment:

1. `Interface validators import`: import the form and step schemas and their
   inferred types from `@acme/validators`.
2. `Interface used components for form context`: import the field atoms to
   register with TanStack Form.
3. `Interface custom types and interfaces`: define the page's values, step and
   branch types, context value, tools contract, and provider props.
4. `Interface setup`: create the TanStack form hook and declare defaults,
   options, and other setup values.
5. `Interface tools catalog`: define the private `use{PageComponentName}Tools()`
   hook. It owns the one form, current step, navigation, pending state, and
   operation error.
6. `Interface custom functions`: keep actions and local functions specific to
   this form inside the tools hook when they need its form, state, or refs.
7. `Interface custom useEffect hooks`: keep form-specific effects and their
   callbacks here, including resume, validation on step or branch changes, and
   platform back handling when needed.
8. `Interface essential output`: expose the provider, context, consumer hooks,
   and grouped exports.

Use the correct `Interface` spelling for new section comments. Keep all eight
comments in this order, including an initially empty custom section. These
section markers are an exception to the general comment and hook ordering
rules in `code-style.md`; still keep hook calls unconditional and respect
initialization dependencies.

Every Expo wizard starts with this tools contract, renamed for its page:

```ts
interface PageAuthTools {
  form: PageAuthForm;
  currentStep: PageAuthStep;
  nextStep: () => void | Promise<void>;
  backStep: () => boolean;
  loading: boolean;
  error: string | null;
  // Add actions and state specific to this form here.
}
```

The tools hook lives in the context, such as `usePageAuthTools()` in
`ContextPageAuth.tsx`. Keep `nextStep`, `backStep`, submission, form-specific
functions, and form-specific effects there. Add a custom action to the tools
object when a step needs it; otherwise leave it private to the hook. Do not
create a feature `utils/` module to move these functions out of the context.
The general `utils/` reuse rule in `structure.md` still applies to unrelated
shared utilities.

The provider creates one wizard instance through the tools hook, wraps children
in that form's `<form.AppForm>`, and exposes its result as `{pageName}Tools`.
Steps call the consumer `useAppForm()` for fields and
`useContext{PageComponentName}()` for tools and shared display data. They never
call the form constructor or the tools hook.

### Step Schemas

Derive every step schema from the full schema with `.pick()` — never restate
fields.

```ts
const schemaPageCreateUser = z.object({
  name: z.string().min(1),
  email: z.email(),
  role: z.string(),
});

const schemaPageCreateUser1 = schemaPageCreateUser.pick({
  name: true,
  email: true,
});
const schemaPageCreateUser2 = schemaPageCreateUser.pick({ role: true });
```

Keep these schemas in `validatorPageCreateUser.ts`. In a validator module, such
as `packages/validators/src/validatorPageAuth.ts`, define one full field schema,
derive numbered step schemas with `.pick()`, and infer exported value types from
those schemas. A step with distinct validation branches appends a descriptive
suffix after its number, such as `schemaPageAuth2SignIn` and
`schemaPageAuth2SignUp`. A flow-wide derived schema uses a descriptive suffix
without a step number, such as `schemaPageAuthOnboarding`. Field-only schemas
are not step schemas. Derive shared submission schemas from the same form fields
instead of extracting separate domain validator modules.

Use `.superRefine()` for cross-field rules. The tools hook selects the active
step schema, including its branch, and validates that step before `nextStep`
advances. Keep validation scoped to the active step or branch and clear stale errors when moving between them. Validate the relevant
full-flow schema before completing the flow. When a step sends a tRPC mutation,
validate its payload with the procedure's shared input schema; the aggregate
wizard schema can cover fields sent to several endpoints.

### Form State and Errors (Expo)

Keep the form and navigation state inside the provider's tools hook; they are
destroyed when the provider unmounts. Never put wizard navigation in a global
store. Use the shared `useAppForm()` and `form.AppField` in steps, and subscribe
narrowly with `form.Subscribe` or `useStore` for derived values. Read field
validation messages from `field.state.meta.errors` and show them at the field
after interaction or attempted submission. Do not maintain a second field-error
map in step components.

Use `tools.error` for recoverable submission or integration errors, separate
from field validation. Clear it before retrying or navigating, display it in
the active step, and preserve entered values for retry. Derive `tools.loading`
from the form's submitting state and prevent duplicate transitions while it is
true. Steps use the same tools object's `nextStep`, `backStep`, `loading`, and
`error`, and keep only transient UI state that belongs to that step.

### Step-Owned Data

Each step fetches what it needs. React Query dedupes.

```tsx
const options = useQuery(trpc.post.list.queryOptions({}));
```

Do not fetch every option list at the top and prop-drill it down.

### Cross-Step Values

Subscribe narrowly with `form.Subscribe` or `useStore` and a selector. Never
subscribe broadly — it re-renders the wizard on every keystroke.

```tsx
<form.Subscribe selector={(state) => state.values.postId}>
  {(postId) => /* only what depends on it */}
</form.Subscribe>
```

### Drafts

A draft is server state: a draft row, saved through a debounced mutation, with
the resume step derived from saved data. Never treat `localStorage` or a client
store as the authoritative draft.
