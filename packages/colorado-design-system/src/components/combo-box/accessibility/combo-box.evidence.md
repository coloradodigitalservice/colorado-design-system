# Accessibility Evidence: `cods-combo-box`

- **Maturity:** stable (`0.x`)
- **Automated review:** Codex, 2026-11-09
- **Tracking:** CODS-P3-029

## Manual review and approval — 2026-12-07

The user confirmed that all required human checks and approvals are complete,
including accessibility lead review, State domain acceptance, client sign-off,
and design approval of the keyboard-active focus treatment. The confirmation
covers the manual matrix below, including screen-reader testing, 400% zoom,
forced colors, localization, and all supported variants and states. Reviewer
identities, screen-reader/browser pairings, versions, and individual
observations were not supplied.

## CODS-P4-016 hardening — 2026-11-19

Developer first pass for Phase 4. This section records the content and
test-audit work and its automated results at that time.

### Documentation page

The `/combo-box/` page follows the component page outline: hero
description, a curated preview of the Default, Grouped options, Required with
error, and Disabled fixture states with their exact generated code, Component
status, `## Guidance` (When to use, Accessibility for combo boxes), and
`## Specifications` (Elements, Markup requirements, Initializing the
controller, Filtering and validation, Limitations). The examples catalogue and
public localization guidance were removed. Guidance reuses the previously
reviewed page copy and was checked against `combo-box.ts`, `combo-box.scss`,
and the metadata. The shared preview helper was updated
(identically to CODS-P4-014) to strip this fixture's `<div>` state wrapper.

### Test audit

| Area                                           | Before      | After       |
| ---------------------------------------------- | ----------- | ----------- |
| Unit (`combo-box.test.ts`)                     | 9           | 9           |
| `web-combo-box.spec.ts`                        | 14 × 3 = 42 | 16 × 3 = 48 |
| `storybook-combo-box.spec.ts` (Chromium)       | 4           | 1           |
| `web-component-docs.spec.ts` combo-box entries | 2 × 3 = 6   | 0           |
| `web-shared-fixtures.spec.ts` combo-box entry  | 1 × 3 = 3   | 1 × 3 = 3   |
| **Playwright runs**                            | **55**      | **52**      |

Decisions:

- **Moved (Storybook → web, now three browsers):** filter/clear/no-results
  status messages; group heading text; disabled input and select; required,
  `aria-describedby`, and `aria-invalid` on the enhanced input. The preview
  shows all four fixture states, so these gain Firefox and WebKit coverage.
- **Consolidated:** disabled and attribute checks folded into the web
  "groups, disabled, validation and reset" test.
- **Removed as duplicates:** Storybook pointer selection and form reset (same
  assertions in web tests 1 and 2); Storybook axe on all states (web axe covers
  all four preview states plus the open no-results list); the legacy
  `web-component-docs.spec.ts` heading and link checks, replaced by the new
  page-outline test (links remain checked by `check-docs-output.mjs`).
- **Added:** page-outline test (headings, four enhanced preview states, code,
  status, no localization or catalogue, 320px reflow, axe).
- **Kept:** every past-defect regression (hover focus, Enter after an
  uncommitted edit, uncommitted text on blur, group-heading click, Tab out of
  the list, keyboard-active focus treatment and forced colors) and the
  no-JavaScript native fallback, which stays in Storybook (Chromium only)
  because it uses its own story; axe was added to it.

### Automated results

Base commit `ba92348`. Local Node 26.5.0 (repo pins 24.21.0; no version
manager installed).

- `pnpm exec vitest run packages/colorado-design-system/src/components/combo-box tests/component-fixtures.test.ts`: 62 passed.
- `pnpm build`: passed, including `check-docs-output.mjs`.
- `pnpm exec playwright test --config config/playwright.built-files.ts` on
  `web-combo-box`, `storybook-combo-box`, `web-shared-fixtures`,
  `web-component-docs`, and `web-accordion` for `web`, `web-webkit`, and
  `storybook`: all combo-box tests passed. The four other pages' "internal links
  resolve" tests fail only under the built-files config (their API request
  needs a server on 4321) and are unaffected by this change.
- Firefox could not launch locally; CI covers `web-firefox`.
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`,
  `pnpm --filter @cods-internal/web validate`: passed.

### Manual review scope

The user confirmed completion of the following review scope; environment
details and individual observations were not provided.

- Typing and filtering, including the open list and result counts.
- Arrow, Enter, Escape, and Tab paths; focus stays in the input.
- Active-option, result-count, and selection announcements.
- Clearing: focus returns to the input and "Selection cleared." is announced.
- No-results state and its announcement.
- Native no-JS fallback (Storybook "Without JavaScript").
- Lifecycle cleanup: destroy restores the native select and value.
- Grouped option names and headings; disabled control; required error.
- Contrast, 400% zoom / 320px reflow, narrow screens.
- Reduced motion, forced colors.
- Internal localization and long-text notes (generated strings are English).

## Keyboard and focus

- Keyboard selection, filtering, Escape and pointer selection passed automated tests in Chromium, Firefox and WebKit.
- Arrow Down highlights results while focus stays in the input; arrow keys navigate; Enter selects; Escape closes. Clear returns focus to the input.
- Focus stays in the input through pointer interaction. Upstream focuses a hovered option, which stopped typing, redirected Enter to the hovered option and, at a CoDS group heading, dropped focus to the document; CoDS suppresses that focus move and keeps arrow navigation on the input. Covered by automated tests in Chromium, Firefox and WebKit.
- Enter on text that matches no option keeps the typed value and stays invalid rather than restoring the previous selection, so a stale value cannot be submitted. Escape still reverts to the previous selection. Covered by automated tests in Chromium, Firefox and WebKit.

## Names and roles

| Element                        | Role     | Name source                                           |
| ------------------------------ | -------- | ----------------------------------------------------- |
| Native select / enhanced input | combobox | Visible label associated with select ID               |
| Results                        | listbox  | USWDS associates the visible label                    |
| Clear button                   | button   | USWDS English accessible label                        |
| Result status                  | status   | USWDS result counts and CoDS selection/clear messages |

- Axe passed on the documented page in Chromium, Firefox and WebKit, including the open no-results state, and on the Storybook fixture in Chromium.

## Screen readers

The user confirmed screen-reader review is complete. Specific screen readers,
browser pairings, versions, and announcement observations were not supplied.

## Reflow, motion, forced colors and localization

- Automated 320 CSS-pixel reflow passed in Chromium, Firefox and WebKit; the user confirmed actual 400% zoom was reviewed.
- Forced-colors focus outline and reduced-motion emulation passed in Chromium, Firefox and WebKit; the user confirmed human high-contrast review.
- The keyboard-active option carries its own indicator rather than relying on the hover fill, which forced colors flattens: it takes `Highlight`/`HighlightText` with an inset outline under `forced-colors: active`, asserted against a non-active sibling in Chromium, Firefox and WebKit.
- USWDS generates English control and status strings; this remains a localization limitation.

## Known limitations and design treatment

- USWDS flattens option groups. CoDS shows group headings and includes each group in the option accessible name. Individually disabled options remain native selects because upstream allows selecting them.
- Required/error, form reset and visual comparison passed the targeted automated and screenshot checks in Chromium; reset and error behavior also passed in WebKit.
- The keyboard-active option's non-forced-colors focus treatment reuses the input's focus-ring token (`--cods-color-bg-action-focus` at `--cods-space-2xs`) as an inset outline, so hover and keyboard-active are no longer identical. The user confirmed design approval of this treatment.
