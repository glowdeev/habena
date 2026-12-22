# Icons

React SVG components for the web design system. `outline/` and `solid/` group
icons by category; `social/` holds brand marks. Each folder has an `index.ts`
that exports its icons, and `@acme/ui` exports all of them.

```tsx
import { IconOutlineBell } from "@acme/ui";

<IconOutlineBell aria-label="Reminders" />;
<IconOutlineBell width={32} height={32} className="text-primary" />;
```

Icons default to 24 × 24 with a `0 0 24 24` viewBox. Monochrome icons draw with
`currentColor`, so the surrounding text color, a CSS class, or the `color` prop
can theme them. Set both `width` and `height` to resize. Every icon accepts
`SVGProps<SVGSVGElement>`.

Each icon has `role="img"`, a readable default `aria-label`, and
`focusable="false"`. Use `aria-hidden` when adjacent text or the containing
control already conveys the meaning:

```tsx
<button type="button" aria-label="Reminders">
  <IconOutlineBell aria-hidden />
</button>
```

## Add an icon

1. Add `Icon{Style}{Name}.tsx` to the matching category folder. Keep the
   geometry and the viewBox of the source drawing, and use `currentColor` for
   monochrome fills and strokes.
2. Export it from the folder's `index.ts`.
3. To use it in the mobile app, add its name to `tooling/icons/manifest.mjs`
   and run `pnpm icons:generate`. See `tooling/icons/README.md`.

The template ships only the icons that the atoms use.

The Apple, Google and Facebook marks in `social/` are trademarks of their
owners. They are included only for sign-in buttons. Follow the brand guidelines
of each owner when you use them.
