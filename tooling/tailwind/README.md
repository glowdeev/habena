# Shared theme

`figma-variables.json` is the local snapshot of the design tokens: 174
variables in the `Nucleus` collection, with a Light and a Dark value for each.
It keeps the original names, the alias relationships, and the values. Replace
this snapshot with an export of your own Figma variables to re-theme both apps.

Run `pnpm --filter @acme/tailwind-config generate` after updating the snapshot.
This produces `global.css` for Tailwind/NativeWind and `tokens.ts` for native
APIs such as React Navigation. `pnpm --filter @acme/tailwind-config test`
checks generated-file drift and compiles representative utilities.

CSS names use lowercase hyphens in place of slashes, spaces, and parentheses:
`semantic/bg/canvas` becomes `--semantic-bg-canvas`. Lengths use CSS pixels;
font weights and line-height ratios stay unitless. Alias relationships remain
CSS variable references.
Figma's floating-point serialization noise is rounded back to the authored
decimal values (for example, `1.600000023841858` becomes `1.6`).
Zero lengths use `calc(0px)` because react-native-css 3.0.1 otherwise drops
zero-valued dark-mode variable overrides. This retains the exact numeric value.

Import `@acme/tailwind-config/global` after Tailwind. Example classes:

```tsx
<View className="bg-semantic-bg-canvas p-space-4 rounded-corner-radius-lg border-stroke">
  <Text className="text-typography-font-size-md text-semantic-fg-base font-sans" />
</View>
```

The default mode is light. NativeWind follows the device color scheme. Next.js
and web Storybook use their existing `.dark` class variant. Web consumers also
import `/web` for compatibility aliases used by the web components and
`/fonts` for the five local Plus Jakarta Sans weights. Expo embeds those same
font files through its expo-font plugin; rebuild the native development client
after changing them.

Native values are available through the original Figma keys:

```ts
import { getTokenValue } from "@acme/tailwind-config/tokens";

getTokenValue("semantic/bg/canvas", "dark");
```

Corner radii are 4, 8, 16, and 32px, plus none and full. The stroke scale is
0, 1, 2, 4, and 8px in Light and zero in Dark; the generator preserves both.

The group `typography/line-height (not available)` contains zero placeholders
in the source. The snapshot keeps those source values and separately records
the actual text styles in `lineHeights`: `body/md` = 1.5,
`heading/heading1` = 1.2, and `label/md-regular` = 1. The generator resolves
these three placeholders to the recorded ratios in CSS and native tokens so
text consumers do not collapse. They remain unitless and are applied per text
role.

The font files are from [Tokotype's Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans)
and retain their OFL license in `fonts/OFL.txt`.
