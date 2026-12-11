# Accessibility Evidence: `cods-header`

- **Component maturity:** stable (`0.x`)
- **Related component metadata:** [`header.metadata.json`](../header.metadata.json)

## Manual review and sign-off — 2026-12-11

Verbal confirmation covered the manual accessibility and QA checks below,
including all documented Header states and the mobile drawer's focus
containment and exit paths. Accessibility-lead approval, Aten Design review,
State domain acceptance, and client sign-off were also confirmed verbally.
Reviewer identities, the exact tested revision, test environments, and
individual observations were not supplied.

- [x] Named landmarks, accessible branding, and skip link to main content.
- [x] Mobile toggle announcements, keyboard operation, hidden links, submenu
      naming and reading order, focus continuity at the breakpoint, and the
      drawer's documented focus containment and exit paths.
- [x] No-JavaScript fallback and initialization/destruction lifecycle.
- [x] Contrast, actual 400% zoom, 320px reflow, and narrow-screen browsers.
- [x] Reduced motion and forced colors.
- [x] Long text, localization, and bidirectional layout.
- [x] Aten Design and State domain review; client sign-off on the tested revision.

### Automated stabilization checks

On the merged working tree with Node 24.21.0, all 383 unit tests passed,
including the Header controller and fixture validation. All 122 selected
browser tests passed: the Header documentation and shared fixtures in
Chromium, Firefox, and WebKit, plus the Header stories in Storybook
(Chromium). This includes the page's Hero, section navigation, and axe check.
The build, workspace checks, Astro validation, formatting, lint, and root
type check also passed.

### Submenu hover contrast remediation — 2026-12-11

A subsequent manual finding identified insufficient submenu-link hover contrast
between 768px and 1024px: the USWDS drawer hover background remained light
while CoDS used white text on a dark flyout. Automated reproduction measured
1.14:1. The enhanced horizontal navigation now keeps its dark flyout background
on hover, matching the desktop treatment; the underline remains visible.

The corrected mega-menu link measured 15.29:1 at 896px. Regression tests verify
at least 4.5:1 for dropdown, multi-column mega-menu, and categorized mega-menu
links at 768px, 896px, 1023px, and 1024px in Chromium, Firefox, and WebKit.
All 37 Header web and Storybook tests passed, including hover-state axe checks
and the existing mobile drawer coverage. Build, lint, formatting, and type
checks passed. This remediation was verified automatically and interactively;
no additional human retest was reported.

## CODS-P4-019 hardening — 2026-11-25

This developer pass covered the documentation and automated checks. PR 107
implemented the Header; its approval did not establish Phase 4 acceptance.

### Documentation and test audit

The page retains isolated previews because USWDS supports one Header per
document; it now identifies component code and shows the shared status block.
The code section shows the fixture-generated default and full markup; expanded
states reuse that markup and remain in Storybook. Drift checks cover both samples.

Before and after: 28 unit cases, 5 web tests per browser (15 runs across
Chromium, Firefox, and WebKit), and 10 Storybook tests (Chromium). Keep them:
they cover distinct page integration, navigation, focus, no-JavaScript behavior,
responsive layout, and regressions from PR 107. Keep the unit suite for
lifecycle, events, validation, submenu behavior, and body padding. No tests
were removed or moved between browsers. The shared fixture spec still checks
the two distinct Header code samples; expanded states use the same markup.

### Automated results — 2026-11-25

Base: `f92de13` (main). Local commands ran with Node 26.5.0, not the
repository-pinned 24.21.0, because nvm was unavailable at the time.

- `pnpm exec vitest run tests/component-fixtures.test.ts packages/colorado-design-system/src/components/header/header.test.ts`: 87 tests passed, including 28 Header cases.
- `pnpm check:workspace`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and `pnpm --filter @cods-internal/web validate`: passed.
- `pnpm --filter @cods-internal/web build`: passed, including the static documentation output checks.
- Browser tests and visual inspection were outside the scope of this pass.

## Review update: 2026-11-19

Implementation changes reviewed in PR 107. This pass used automated checks only.

- The horizontal navigation now shows from 48em (768px), as in the Figma
  tablet frame. The drawer applies only below 48em.
- The Header has the low elevation shadow from 48em.
- A new `full` fixture state shows search, a Language Selector, a dropdown, a
  multi-column mega menu, and a categorized mega menu. Submenus use the pinned
  USWDS navigation behavior. Without JavaScript every submenu link stays visible.
- While the drawer is open, Menu and its ancestors stay in the accessibility
  tree, so its `aria-expanded="true"` is exposed. The logo and the rest of the
  page stay hidden.
- When widening the window closes the drawer, focus stays on the focused
  navigation link, or moves to the first visible navigation control.
- The controller keeps the page's own `<body>` padding: it adds the scrollbar
  width while the drawer is open and restores the inline value on close and on
  `destroyHeader`.

## Keyboard

- [x] Every interactive element is reachable using only the keyboard, in a logical (visual/DOM-matching) order.
- [x] No keyboard trap: focus can always move away from the component using standard keys.
      **Decision:** below 48em the open drawer keeps Tab and Shift+Tab inside it
      (USWDS focus trap). Escape, Close, the overlay, or following a link closes
      it and returns focus to Menu, so focus is never stuck. This is the
      explicit, documented exception to CODS-P3-011's "no modal-style focus
      trapping" default, chosen on 2026-11-17 to reuse the USWDS behavior that
      matches the Figma drawer. The accessibility lead's approval is recorded above.
- [x] Documented keyboard interactions: Tab and Shift+Tab move through the logo
      link and navigation links in DOM order on wide screens. Below 48em, Tab
      reaches the logo link and Menu; Enter or Space on Menu opens the drawer and
      focuses Close; Tab and Shift+Tab cycle through Close and the links inside
      the drawer; Escape closes it and returns focus to Menu.

## Focus

- [x] Visible focus indication uses the approved focus tokens at every focusable state.
- [x] Focus is placed predictably on open, close, add, remove, and error/validation state changes:
      opening moves focus to Close; closing returns it to Menu; widening the
      window to 48em or wider closes the drawer.

## Naming and roles

- [x] Accessible name and role documented for each interactive element:

  | Element         | Role       | Accessible name source                          |
  | --------------- | ---------- | ----------------------------------------------- |
  | Header          | banner     | Implicit when `<header>` is a child of `<body>` |
  | Logo link       | link       | `aria-label`; the image has `alt=""`            |
  | Menu            | button     | Visible text; `aria-controls` the navigation    |
  | Navigation      | navigation | `aria-label="Primary"`                          |
  | Close           | button     | `aria-label="Close menu"`; icon is hidden       |
  | Navigation link | link       | Visible text; current page has `aria-current`   |

- [x] Accessible name/role documented for each state variation: the controller
      sets Menu's `aria-expanded` to `false` or `true`. While the drawer is
      open, USWDS sets `aria-hidden="true"` on page content outside the
      navigation; the controller keeps Menu and its ancestors exposed so its
      expanded state remains available, including when the header is nested.
      Without JavaScript, Menu and Close are hidden and have no expanded state.

## Screen reader verification

- [x] Manual screen-reader verification was confirmed verbally; the screen-reader
      and browser pairings were not supplied.
- [x] Review of announced names, roles, states, and reading order was confirmed
      verbally; individual observations were not supplied.

## Zoom and reflow

- [x] Verified usable at 400% zoom / 320px-equivalent reflow without loss of content or function.
      Automated: at 320px without JavaScript every link is visible, 48px tall,
      and the header does not overflow.

## Motion

- [x] Animation (if any) respects `prefers-reduced-motion`. USWDS disables
      the drawer slide-in under `prefers-reduced-motion`; the component removes
      the overlay fade.

## Forced colors / high contrast

- [x] Component remains usable and distinguishable under a forced-colors mode.
      The current-page indicator is a border, so it renders in a system color;
      other links' transparent indicator borders are set to `Canvas`. Automated
      axe checks also ran with forced colors emulated.

## Localization

- [x] String expansion, truncation, and wrapping behavior noted for long or translated content. Wide-screen links wrap onto more rows; drawer labels wrap within the 240px drawer.
- [x] Bidirectional text behavior noted: layout uses logical properties; USWDS pins the drawer to the physical right edge.

## Implementation notes

- The overlay uses USWDS's default scrim because Figma defines no Colorado
  overlay token.
- PR 107 implemented tablet navigation, dropdowns, mega menus, search, and a
  language control. Its recorded Figma deviations were approved in that PR.

## Automated and browser verification

On 2026-11-17, 17 Vitest unit tests covered the lifecycle (idempotent `init`,
`destroy` restoring authored markup, closing an open drawer on `destroy`),
events, every close path, nested-ancestor exposure, and invalid markup. The
Storybook Header suite (Chromium) and the documentation Header suite
(Chromium and WebKit) passed 13 browser tests: wide layout, the drawer's
open and close paths, keyboard focus order and wrap, the overlay, resizing,
the no-JavaScript fallback at 320px with forced colors and reduced motion, and
axe checks in collapsed, expanded, and no-JavaScript states. Firefox could not
launch on the local machine during that run because of a Playwright profile
error that also affected existing suites.
