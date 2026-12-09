# Accessibility evidence: `cods-radio`

- **Maturity:** stable (`0.x`)
- **Automated implementation review:** 2026-10-16
- **Component metadata:** `radio.metadata.json`

## Manual review and approval — 2026-12-07

The user confirmed that all required human checks and approvals are complete,
including accessibility, design and domain review, and client approval, and
that every component contract criterion is satisfied. The confirmation covers
all supported variants and states, including the review areas below.
Screen-reader/browser pairings, versions, reviewer identities, and individual
observations were not supplied.

### Review scope

- Keyboard: Tab, arrow keys, and Space; label and tile activation, group
  isolation, disabled options and groups, and absence of keyboard traps.
- Focus: visible focus on default and tile options, including errors, and
  predictable native focus during selection.
- Naming and roles: fieldset and legend group names, input labels, required
  and invalid states, and the associated error description.
- Screen reader: group names, selection and disabled states, option position,
  required and invalid states, and the group-level error description.
- Zoom and reflow: 400% zoom, 320px reflow, long labels and tile content.
- Motion and forced colors: reduced motion and high-contrast presentation.
- Localization: long text, Spanish, and right-to-left examples.

The user did not provide individual observations or screen-reader pairings;
the confirmation above does not supply those details.

### Automated validation — 2026-12-07

- Radio web tests in Chromium, Firefox, and WebKit and Radio Storybook tests
  passed 32 checks. Shared Radio, Card, and Combo Box fixture checks passed
  12 checks across the three web browsers.
- The fixture test suite passed 59 tests; the full unit suite passed 383 tests.
- Build, workspace and release-readiness checks, lint, typecheck, formatting,
  and web validation passed.

## Phase 4 hardening — 2026-11-19

The `/radio/` page documents a curated preview, generated code, component
status, guidance, and specifications. Preview states are `default`, `selected`,
`disabled`, `disabled-group`, `error`, `tile`, and `tile-error`; the tile icon
uses the built package sprite. Localization and right-to-left fixture states
remain in Storybook and tests.

The test audit added a page-outline check and moved long-content, Spanish,
right-to-left and disabled tile group checks to Storybook, since those states
are not in the curated preview. Web tests retain keyboard and selection,
disabled groups, errors, focus, typography, forced colors, progressive
enhancement, geometry, tile behavior, and axe checks.

At base commit `ba92348`, `pnpm build`, lint, typecheck, formatting, and web
validation passed; `pnpm test` passed 328 tests. Radio, shared-fixtures, and
Accordion browser specs passed 86 checks in Chromium, WebKit and Storybook.
Firefox could not launch locally on that run; no Firefox result is inferred.

## Earlier automated review

On 2026-10-16, Chromium and WebKit checks covered keyboard operation, focus,
accessible names and roles, 320px reflow, reduced motion, forced colors,
Spanish and right-to-left layout. Firefox could not launch on that run.
Emulation and accessibility-tree assertions alone do not establish human
screen-reader observations or acceptance.

On 2026-10-21, a follow-up reported 145 unit tests and 25 browser checks across
Chromium, Firefox, WebKit and Storybook Chromium. Coverage included label
activation, native arrow keys, error hover, tile geometry, group exclusivity,
disabled options, no CSS or JavaScript, forced colors, and reflow. The native
radio indicator remains CSS-drawn, with native inputs restored in forced colors.
Focus and hover regression checks cover the visible inset border and focus ring.

On 2026-10-27, tile tests covered supporting text, decorative icons, invalid
and disabled groups, long and translated content, native selection, reflow,
and axe in Chromium and WebKit, plus Storybook axe. Firefox could not launch
on that run.

The design guidance contains differing option-count recommendations: the
Default variant guidance says more than five, while the comparison table says
two to five. Both remain documented.
