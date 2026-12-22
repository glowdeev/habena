# Native icons

`packages/ui/src/icons` is the artwork source of truth. Expo uses generated
`react-native-svg` components in `apps/expo/src/components/icons` so its runtime
does not import the web package or DOM components.

Add a library export name to `manifest.mjs`, then run `pnpm icons:generate`.
Never edit the generated geometry. `pnpm icons:check` catches source drift and
`pnpm icons:test` checks conversion, IDs, brand colors, and generated parity.
The root `pnpm test` command runs those checks before package tests.
Unsupported SVG markup fails generation rather than silently dropping artwork.

Import named icons or `IconComponent`/`IconProps` from `../icons` in an atom.
`size` defaults to 24; `width`, `height`, `color`, and other native `SvgProps`
can override defaults. Monochrome icons inherit `color`; social brand colors
remain exactly as the source library defines them.

Icons are decorative by default. The containing control should carry its
accessible name. For a standalone meaningful icon, pass `accessibilityLabel`;
the native icon then exposes the image accessibility role.
