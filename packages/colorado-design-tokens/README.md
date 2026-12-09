# Design tokens

Reviewed DTCG files in Git are the release authority. The supplied State workbook and Figma screenshots are the initial design references. This package remains private; publication and release packaging are separate work.

## Edit and generate

Edit `src/*.tokens.json`, then run `pnpm tokens:validate`, `pnpm tokens:build`, and `pnpm check` from the repository root. Commit sources and all four generated files together. Never edit generated files directly. Style Dictionary is pinned to 5.8.0.

`pnpm tokens:check` validates and regenerates into a temporary directory, comparing the entire file set and bytes with `generated/`. Missing, modified, and unexpected files fail. It is uncached in Turbo and runs before build in `pnpm check` and CI, so regeneration cannot conceal drift. Explicit `tokens:build` intentionally updates committed outputs. Turbo builds tokens before dependent packages and caches `generated/**`.

## Project profile

The catalog uses a constrained [DTCG 2025.10 format](https://www.designtokens.org/tr/2025.10/format/) profile, validated by `profile.schema.json`. This is not a validator for every DTCG feature. Each category contains flat, lowercase kebab-case keys; every token has `$type`, `$value`, and `$extensions.org.colorado.source` with the original name and source location. Optional `$description` is supported.

Supported literals are sRGB colors (three normalized components and explicit alpha), dimensions with numeric value and `px` or `rem` unit, font families (string or nonempty string array), numeric font weights from 1 through 1000, and numbers. Units are preserved; no pixel-to-rem conversion occurs. Composite tokens, inherited types, alternate color spaces, and embedded mode objects remain outside this profile. Responsive modes use explicit desktop/mobile token names. A limited flat `component` category supports same-type aliases to semantic roles; see the [token catalog review](references/catalog-review.md).

Any supported type can instead use an exact whole-value reference such as `{color.co-blue-80-brand}`. References must target the same type. Multi-step aliases are supported; missing targets, cycles, duplicate JSON keys/token paths, and flattened-name collisions fail with source paths. Do not place literal values on semantic colors when a palette alias exists.

A path such as `color.bg-action-primary-hover` becomes `$color-bg-action-primary-hover` in Sass, `--cods-color-bg-action-primary-hover` in CSS, and `color-bg-action-primary-hover` in JSON. CSS preserves references as `var()`; Sass and JSON resolve them. JSON is a flat value dictionary, with dimensions and colors serialized as CSS strings and numeric tokens retained as numbers. Type declarations describe this dictionary and its valid names. Outputs are sorted with static headers and no timestamps.

## Consumers

```scss
@use '@colorado-digital-service/colorado-design-tokens' as tokens;

.example {
  color: tokens.$color-text-primary;
  padding: tokens.$space-sm;
  border-radius: tokens.$radius-sm;
  font-size: tokens.$font-size-sm;
}
```

Configure Sass's load path to the consumer's `node_modules` (the core build does this with `--load-path=node_modules`). The package-root `_index.scss` forwards generated variables. A workspace dependency must be installed before this import resolves.

CSS consumers import `@colorado-digital-service/colorado-design-tokens/tokens.css`. TypeScript consumers use:

```ts
import tokens from '@colorado-digital-service/colorado-design-tokens/tokens.json' with { type: 'json' };
import type { TokenName } from '@colorado-digital-service/colorado-design-tokens/types';

const name: TokenName = 'color-text-primary';
const value = tokens[name];
```

Use semantic colors in components. Palette tokens exist to supply aliases. Desktop and mobile typography are separate tokens; later component styles choose responsive behavior.

## Sources and pending decisions

See [design-to-code mapping](references/mapping.md) and `references/design-values.json` for the 54 palette colors and all 46 source roles, including roles with identical values. The reference JSON records the source rows and serves as an independent test reference, not generator input. Changing it requires explicit design review of the replacement source, not merely updating a failing test.

Spacing is 4, 8, 12, 16, 24, 32, 48, 64, and 80px, mapped to the `2xs` through `4xl` scale. Dedicated icon-size tokens map Small to 16px and Medium to 24px, matching the Figma icon specification. Radius is none=0, sm=2, md=4, lg=8px. Typography uses the desktop and mobile design-reference tables, retaining their explicit line heights and paragraph spacing even where they differ from font size. Families are Museo Slab, Open Sans, and Source Code Pro; font binaries and licenses are not distributed here. `font-size-sm` aliases desktop body small (14px).

`radius-full` is 9999px, following the written radius specification rather than the alternate variable-panel value of 999. `color-shadow` is defined as black (#000000) for the base color only; the additive `color-elevation-shadow` and scalar `elevation-*` tokens describe the observed 12% light-theme shadows. Do not apply `elevation-opacity` again to the translucent shadow color.

The Language Selector notes explicitly describe a 4px blue trigger ring with a 2px white gap and a 2px navy row outline. `focus-ring-width`, `focus-ring-offset`, `color-focus-gap`, `focus-row-width`, and `color-focus-row` encode these treatments. The trigger uses the workbook's `color-bg-action-focus`. A transparent outline offset alone does not paint a white gap; the sample includes a white spread shadow. These are two focus treatments, not competing system-wide values. Component styles select the appropriate treatment and still require keyboard/forced-color verification.

The seven alert and visited-link tokens record their Figma file nodes in `$extensions.org.colorado.source`, but the Figma variable names and library version were not supplied and are not recorded here. Design and accessibility review of these tokens is pending. Do not treat them as design-approved until a human records both.

## Contract sample reconciliation

Both complete sample Sass files now compile in tests. The disclosure uses `color-border-subtle`, the existing `color-bg-action-focus`, and the documented trigger focus dimensions. The tag uses `color-bg-surface-secondary`, `color-bg-tag-info`, and `color-text-tag-info`.

`src/supplemental.tokens.json` separates these implementation mappings from the unchanged 46 source roles. Secondary surface maps to gray/10; subtle border to gray/20; blue tag background to blue/20 and its dark text to blue/90. The visited-link color maps to plum/80; Info, Warning, and Urgent alert backgrounds map to blue/10, yellow/10, and red/10, and their borders to blue/60-brand, yellow/30-brand, and red/60-brand. Success alert aliases preserve existing green surface and success state mappings; design and accessibility review remain open. The Accordion focus ring (`color-bg-action-focus`), and the disabled button border (`color-bg-disabled`, matching the Figma disabled fill) reuse existing tokens or USWDS defaults and add no token. These choices follow the design references and existing palette; they are implementation decisions rather than exact source mappings. Reviewers can assess concrete values instead of unresolved placeholder names. The controller contract uses the module-function API `init(root)` / `destroy(root)`.

## Accessibility and troubleshooting

`references/contrast-pairs.json` records the 66 selected text, tag, link, button, form-border, icon, alert, and focus-color pairs and their thresholds. The icon pairs cover documented foreground/background combinations; they do not approve arbitrary `currentColor` combinations. The Warning alert border (`border-alert-warning` on `bg-alert-warning`, 1.37:1; 1.46:1 against the default surface) remains below the 3:1 threshold. On 2026-10-13, the CoDS technical lead accepted these known warning-accent contrast failures as documented decorative exceptions, limited to uses where the accent is not the sole control boundary or state cue. The report records their measured ratios separately from passing pairs; this is not a WCAG conformance claim or accessibility-owner approval. Accessibility review remains outstanding; see the [catalog review](references/catalog-review.md#recorded-technical-lead-risk-acceptance-2026-10-13). Validation does not change the measured results to pass. Disabled states are excluded. These checks do not approve component accessibility or arbitrary token combinations.

Review full focus visibility and obscuration, reduced-motion behavior, typography at zoom/reflow and with fallback fonts, and forced-color rendering at component level. Preserve native semantics and test keyboard and assistive-technology behavior. The focus-color check against white does not establish a complete focus treatment.

For profile errors, follow the reported source path and supported types above. For alias errors, check the exact category/key and type. For drift, regenerate intentionally and review the diff; remove unexpected generated files only after checking their purpose. For Sass resolution, confirm the workspace dependency, install, load path, and generated files. Human design and technical acceptance are tracked through the pull-request review process.

## Phase 3 catalog

The [catalog review](references/catalog-review.md) documents responsive mode representation, the limited component alias category, contrast exceptions, dependencies, and migration guidance. The [28-component inventory](references/component-token-inventory.json) records component token dependencies and explicit Maps/Videos design gaps. Validate/build/check verify that inventory paths exist in the Git token catalog and independently scan implemented component styles to reject undocumented or stale dependencies. Figma exports are not validation inputs; Git token sources and generated outputs remain authoritative. Gray and yellow tag text retain the shared `color-text-primary` semantic alias. New values and unresolved design decisions still require human design and accessibility review.
