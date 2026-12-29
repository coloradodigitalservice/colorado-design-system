# Core design system

This package owns semantic HTML fixtures, layered CSS, optional TypeScript controllers, metadata, icons, assets, and accessibility evidence for components. It depends on the token package and on a pinned USWDS release ([ADR-002](../../docs/adrs/002-uswds-foundational-dependency.md)). Every component in this package must follow the [canonical component contract](../../docs/governance/component-contract.md).

## License and fonts

CoDS is MIT licensed, copyright 2026 State of Colorado. Third-party assets retain their own terms; the package includes an index at `dist/licenses/THIRD-PARTY-LICENSES.md`, font notices in `dist/fonts/`, the Phosphor notice in `dist/icons/LICENSE`, and the State logo trademark notice in `dist/logos/NOTICE.md`.

Open Sans and Source Code Pro are bundled under SIL OFL 1.1, and Roboto Slab Medium (500) is bundled under Apache 2.0. **Museo Slab is not bundled or downloaded automatically.** The h1 family stack prefers Museo Slab, then Roboto Slab, then system fonts. Consumers can obtain their own Museo Slab 500 normal web-use license from a provider linked by the [foundry](https://www.exljbris.com/museoslab.html), host the supplied webfont in their own site, and declare `@font-face` with family `Museo Slab`, style `normal`, and weight `500`. Do not add the font to CoDS packages or release archives. See the [Typography guide](../../apps/web/src/content/docs/typography.md) for the full setup and license precautions.

## Build & Development

### Building the package

The design system uses [Vite](https://vitejs.dev/) in library mode to compile TypeScript components and Sass/CSS into distributable ESM and CSS bundles.

```bash
# One-time production build
pnpm run build

# Watch mode for development
pnpm run build:watch
```

### Build outputs

After running `pnpm run build`, the `dist/` directory contains:

- **`colorado-design-system.mjs`** – ESM bundle with all component controllers and exports
- **`colorado-design-system.css`** – Compiled CSS from `src/styles/index.scss`
- **`index.d.ts`** – TypeScript type declarations for the main entry point
- **`components/*.d.ts`** – Type declarations for individual components (as they are added)

### Adding a new component

1. Create a component directory under `src/components/<component-name>/`:

   ```
   src/components/<component-name>/
   ├── <component-name>.metadata.json
   ├── <component-name>.fixture.html
   ├── <component-name>.scss
   ├── <component-name>.ts              (if interactive)
   └── accessibility/
       └── <component-name>.evidence.md
   ```

2. For interactive components, export the controller in `src/components/<component-name>/<component-name>.ts`:

   ```typescript
   export function init(root: HTMLElement) {
     // Initialize component
   }

   export function destroy(root: HTMLElement) {
     // Clean up
   }
   ```

3. Add an export in `src/components/index.ts`:

   ```typescript
   export {
     init as initComponentName,
     destroy as destroyComponentName,
   } from './component-name/component-name.js';
   ```

4. Forward the component Sass partial in `src/styles/index.scss`. The build
   automatically copies every component's fixture and metadata, and wildcard
   exports expose `./fixtures/<name>.html` and `./metadata/<name>.json` for all
   maturities. The reserved `shared/` directory is skipped; missing either asset
   in a component directory fails the build. No export entry is needed for each
   component. Controller functions are exported from the main bundle.

### Package exports

The package provides several export patterns for consumers:

```typescript
// Main bundle with all components
import { initComponentName } from '@colorado-digital-service/colorado-design-system';

// Styles
import '@colorado-digital-service/colorado-design-system/styles.css';
```

Fixtures and metadata are exported through `./fixtures/*.html` and
`./metadata/*.json`, including experimental components. Video remains
experimental and is outside the supported 1.0.0 component contract. Consult the
metadata for maturity; an exported path does not imply stability. Per-component
controller subpaths are not exported.

### Site Alert (stable)

The first static vertical slice is `cods-site-alert`, a themed USWDS Site Alert.
Load the package stylesheet and use the canonical fixture structure. It requires
no JavaScript controller. Package exports include `./fixtures/site-alert.html`
and `./metadata/site-alert.json`; both are copied from component source at build
time. Public usage and customization are documented in
[`apps/web/src/content/docs/site-alert.md`](../../apps/web/src/content/docs/site-alert.md).
Accessibility review status is recorded beside the component in
`src/components/site-alert/accessibility/site-alert.evidence.md`.

USWDS CSS and its Colorado brand overrides are emitted together in `uswds`.
The layer order is `uswds`, `cods.reset`, `cods.base`, `cods.components`,
then `cods.utilities`. CoDS component rules live in `cods.components`, so normal
rules override upstream styles without raising selector specificity. Consumers
may use `cods.utilities` for their own overrides. Unlayered consumer CSS takes
precedence over normal layered rules. USWDS utilities using `!important` cannot
be overridden by normal declarations.

## Accordion (stable)

CODS-P2-002 selects Accordion as the interactive vertical slice. Import
`initAccordion`, `initAllAccordions`, `destroyAccordion`, and
`setAccordionExpanded` from the package root. Its USWDS toggle behavior is
bundled; consumers do not need a second runtime script. Import the compiled
stylesheet from `@colorado-digital-service/colorado-design-system/styles.css`.
The extensionless `/styles` path remains a compatibility alias for the same
built stylesheet; prefer `/styles.css` for new imports.

Canonical HTML and metadata are exported as `./fixtures/accordion.html` and
`./metadata/accordion.json`. The reference page at `/accordion/` documents
markup, initial state, keyboard behavior, configuration, and
`cods-accordion:change` events. Storybook's `Components/Accordion` stories use
the same fixture. See
[accessibility evidence](src/components/accordion/accessibility/accordion.evidence.md)
for automated coverage and manual review.

## Checkbox (stable)

Checkbox uses native inputs and works without a controller. Set the native
`indeterminate` property with JavaScript for the mixed state. The
[Checkbox page](../../apps/web/src/content/docs/checkbox.md) documents usage,
and the [accessibility evidence](src/components/checkbox/accessibility/checkbox.evidence.md)
records the review.

## Tooltip (stable)

Tooltip adds a short, supplemental description on hover or focus. Keep
essential information visible rather than relying on the native `title`
fallback without JavaScript. The
[Tooltip page](../../apps/web/src/content/docs/tooltip.md) documents usage and
the controller lifecycle, and the
[accessibility evidence](src/components/tooltip/accessibility/tooltip.evidence.md)
records the review.

## Divider (stable)

Divider uses semantic HTML and works without a controller. The
[Divider page](../../apps/web/src/content/docs/divider.md) documents usage,
and the [accessibility evidence](src/components/divider/accessibility/divider.evidence.md)
records the review.

## Footer (stable)

Footer provides Full and Compact layouts. Full progressively enhances its
mobile groups into disclosures; Compact needs no JavaScript. The
[Footer page](../../apps/web/src/content/docs/footer.md) documents usage, and
the [accessibility evidence](src/components/footer/accessibility/footer.evidence.md)
records the review.

## Hero (stable)

Hero is a static page introduction and works without a controller. The
[Hero page](../../apps/web/src/content/docs/hero.md) documents usage, and the
[accessibility evidence](src/components/hero/accessibility/hero.evidence.md)
records the review.

## In-Page Navigation (stable)

In-Page Navigation uses native links to jump to sections without JavaScript.
Its optional controller highlights the current section. The
[In-Page Navigation page](../../apps/web/src/content/docs/in-page-navigation.md)
documents usage, and the
[accessibility evidence](src/components/in-page-navigation/accessibility/in-page-navigation.evidence.md)
records the review.

## Link (stable)

Link uses native anchors and works without a controller. The
[Link page](../../apps/web/src/content/docs/link.md) documents usage, and the
[accessibility evidence](src/components/link/accessibility/link.evidence.md)
records the review.

## Modal (stable)

Modal supports dismissible and forced-action dialogs. Without JavaScript,
the content stays inline and the trigger is inert. The
[Modal page](../../apps/web/src/content/docs/modal.md) documents usage and
the controller lifecycle, and the
[accessibility evidence](src/components/modal/accessibility/modal.evidence.md)
records the review.

## Radio Buttons (stable)

Radio Buttons use native inputs and work without a controller. The
[Radio Buttons page](../../apps/web/src/content/docs/radio.md) documents usage,
and the [accessibility evidence](src/components/radio/accessibility/radio.evidence.md)
records the review.

## Search (stable)

Search uses native forms and works without a controller. The
[Search page](../../apps/web/src/content/docs/search.md) documents usage,
and the [accessibility evidence](src/components/search/accessibility/search.evidence.md)
records the review.

## Tag (stable)

Tags are static labels and work without a controller. The
[Tag page](../../apps/web/src/content/docs/tag.md) documents usage, and the
[accessibility evidence](src/components/tag/accessibility/tag.evidence.md)
records the review.

## Migrating from plural component names

| Before                                        | Use instead                                 |
| --------------------------------------------- | ------------------------------------------- |
| `cods-breadcrumbs` and `--cods-breadcrumbs-*` | `cods-breadcrumb` and `--cods-breadcrumb-*` |
| `cods-tags`                                   | `cods-tag`                                  |
| `cods-videos`                                 | `cods-video`                                |

Use the new class prefixes for elements (`__`) and modifiers (`--`) too. For
package imports under `fixtures/`, `metadata/`, and `examples/`, use the
singular filenames: `breadcrumb`, `tag`, and `video` with the same extension.
The documentation paths and Storybook story IDs use those same singular names.
Keep existing `usa-breadcrumb*`, `usa-tag`, and `--cods-component-tag-*` tokens.

## Toast/Snackbar (stable)

Toast/Snackbar adds supplemental notifications with JavaScript. Keep the same
information and actions available in context even if the toast script does not
run. The [Toast/Snackbar page](../../apps/web/src/content/docs/toast.md)
documents usage, and the
[accessibility evidence](src/components/toast/accessibility/toast.evidence.md)
records the review.

## Icon (stable)

The package and static release ship the complete Regular sprite and an ID-only
index from the pinned `@phosphor-icons/core` development dependency. Browse
[Phosphor Icons](https://phosphoricons.com/); an available ID is not a blanket
design or accessibility approval. The index records source, version, license,
weight, and the SHA-256 of the **full** sprite, without categories or per-icon
metadata. `icons/sprite.svg`, `icons/catalog.json`, and `icons/LICENSE` are
exported. The sprite also embeds the MIT notice so generated subsets retain it.

Maintainers update the exact Phosphor pin and lockfile, run `pnpm icons:build`
from the repository root, and commit `generated/icons/sprite.svg` and
`catalog.json`. Never edit those outputs by hand. `pnpm icons:check` compares
both with the pinned source and runs before the package build. There is no
per-icon approval list to update.

### Select a sprite in Vite

```js
import { codsIcons } from '@colorado-digital-service/colorado-design-system/icons/vite';

export default { plugins: [codsIcons()] };
```

In the module rendering an icon, import the sprite URL and use a literal ID:

```js
import spriteUrl from '@colorado-digital-service/colorado-design-system/icons/sprite.svg?url';

const iconHref = `${spriteUrl}#house`;
```

Use the resulting URL in `<use href>`. The plugin scans Vite-loaded modules
and HTML entrypoints, including imported CoDS fixtures and examples, validates
recognized IDs, and emits a content-hashed subset in production. It rewrites
sprite URLs in HTML entrypoints, including bare-relative
`icons/sprite.svg#house` and paths such as `./icons/sprite.svg#house`. Explicit
external URLs are not rewritten. An imported raw fixture is not rewritten
automatically: replace its sprite path, whether `icons/sprite.svg` or
`/icons/sprite.svg`, with `spriteUrl` when rendering it. Canonical URLs embedded
directly in JavaScript, TypeScript, Astro, Vue, or Svelte modules fail with a
source location rather than producing a broken URL; use the imported sprite
URL there. Stylesheets must use standalone CSS icons rather than canonical
sprite URLs. Development serves the full sprite. Supported source references
are literal `icons/sprite.svg#house` URLs with or without a path prefix, literal
fragments after the directly imported URL, and a simple conditional with two
literal IDs. A recognized unresolved expression fails in subset mode. The
plugin does not interpret arbitrary program execution, follow external data,
or validate unrecognized reference syntax.

If IDs are only known at runtime, deliberately use
`codsIcons({ mode: 'full' })` and validate them against
`@colorado-digital-service/colorado-design-system/icons/catalog.json` in your
application. Native `<use>` renders an unknown fragment blank; the full sprite
alone does not throw. Serve the sprite on the same origin when possible:
cross-origin external SVG `<use>` is not guaranteed even with CORS headers.

### Static and other build pipelines

The package's `cods-icons` command works without Vite or Phosphor installed:

```sh
pnpm exec cods-icons --input ./src --output ./public/icons/sprite.svg
```

Repeat `--input` for additional files or directories. The command scans
supported text source files, not the import graph; include any rendered package
fixtures or scan generated HTML. Use `--validate` instead of `--output` to
check recognized references without writing. Use `--full` with `--output`
only when runtime IDs require the complete sprite; validate those IDs in the
application. A zero-build consumer can copy the full `icons/` directory, but
native `<use>` cannot report an invalid fragment.

The package ships standalone SVGs only for its compiled CSS. To generate
additional files for literal CSS `url(./icons/<id>.svg)` references, add
`--css-output ./public/icons`. The command also writes
`PHOSPHOR-LICENSE` there. It does not remove previously generated files; use a
dedicated build-output directory and clean it as part of the consuming build.
The normal sprite and CSS-mask SVGs use `currentColor`; an image or CSS
background cannot inherit it, whereas a CSS mask can use the element's color.
The package's fixed-color variants preserve USWDS or token-verified component
foregrounds and are not a general theming mechanism.

Use SVG `<use>` references with `focusable="false"`. Decorative icons use
`aria-hidden="true"`; meaningful standalone SVGs need an accessible name.
The 16px and 24px size modifiers preserve the square aspect ratio.
`cods-icon--mirror-in-rtl` is opt-in for logical interface flow only. See the
[Icon page](../../apps/web/src/content/docs/icon.md) for sizing, contrast,
localization, and accessible usage.

Keep the Phosphor MIT notice when redistributing icons. Phosphor and Phosphor
Icons identify the upstream project and do not imply affiliation or
endorsement; their name and branding are not CoDS marks.

## Shared examples

Fixtures, metadata, and generated per-state examples are available through
`./fixtures/*.html`, `./metadata/*.json`, and `./examples/*.json`. The package
build validates canonical source and generates samples for Astro, Storybook,
and the static HTML consumer. See [the shared fixture workflow](../../docs/governance/shared-fixtures.md)
for state mappings, runtime review instructions, and drift checks.
