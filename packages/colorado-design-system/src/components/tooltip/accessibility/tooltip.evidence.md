# Accessibility Evidence: `cods-tooltip`

**Maturity:** stable (`0.x`)

**Component type:** C (CoDS divergent from USWDS tooltip); direction approved in PR #98 review

**Divergence approval:** State design and accessibility approved the Type C divergence.

**Review recorded:** 2026-12-12, by verbal confirmation.

**Tracking:** CODS-P3-035, CODS-P4-037

## Manual review and approval — 2026-12-12

The requester verbally confirmed completion of the manual review and approval
for stabilization, covering the checks below, State accessibility review, State
domain acceptance, and client sign-off. Reviewer names, browser and assistive
technology versions, and observed screen-reader announcements were not supplied.

## CODS-P4-037 hardening — 2026-11-25

### Documentation page

The page uses the shared preview, code, and status, followed by guidance and specifications. The preview retains all five fixture states. It explains supplemental descriptions, accessible names, initialization, placement, and limitations. The public localization section and examples catalogue were removed; localization remains in this evidence. Status does not claim conformance.

### Test audit

| Area                                          | Before | After |
| --------------------------------------------- | -----: | ----: |
| Unit cases                                    |     11 |    11 |
| Web Tooltip runs (1 test × 3 browsers)        |      3 |     3 |
| Storybook Tooltip runs (Chromium)             |     13 |    13 |
| Shared web fixture runs (1 test × 3 browsers) |      3 |     3 |
| Shared Storybook fixture runs (5 states)      |      5 |     5 |

The web smoke test was updated for the shared page outline and preview, preserving focus and axe checks. Keep the distinct lifecycle, geometry, hover, focus, contrast, and prior-review regressions; no identical tests were identified for safe removal. No tests moved between browser engines.

### Automated results

Base: `f92de13` (main). Tooltip unit tests: 11 passed. `pnpm build` (including token and static documentation checks), `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and `pnpm check:workspace` passed. The first build logged a TypeScript TS7022 diagnostic in the Tooltip controller despite exiting successfully; an explicit type annotation addresses it. These checks used Node 26.5.0, not the pinned 24.21.0. The hardening pass did not rerun browser tests or visual checks.

### Manual review matrix

- [x] Focus and hover appearance, persistence and pointer movement onto the tooltip; Escape dismissal without focus loss and fresh interaction reopening.
- [x] VoiceOver/Safari and NVDA or JAWS announcements, including an existing description and the trigger's separate accessible name.
- [x] Viewport collision, scrolling, clipping, 400% zoom and 320px reflow, including the no-fit fallback.
- [x] Essential information available on touch devices and without JavaScript; lifecycle initialization and cleanup preserve focus.
- [x] Contrast and visual treatment with design; forced colors and reduced motion.
- [x] Internal localization, long text, and right-to-left layout.
- [x] State domain acceptance and client sign-off on the tested revision.

## Keyboard and focus

- [x] Tab and Shift+Tab reach each trigger and focus remains on the trigger when Escape dismisses the tooltip.
- [x] Focus indication is visible and unobscured, including at 400% zoom.
- Automated: unit tests cover focus, hover, Escape, reopening on a fresh hover or focus after Escape, and focus preserved through `init` and `destroy`. Browser tests cover Escape without moving focus and the trigger staying unobscured in a 320 × 180 viewport with 125 characters of text.
- Manual: focus was preserved through `init` and `destroy` in Chromium, Firefox, and WebKit on 2026-11-19.

## Names and roles

| Element | Role              | Name or description source                                          |
| ------- | ----------------- | ------------------------------------------------------------------- |
| Trigger | button in fixture | Visible button text; tooltip is supplemental description            |
| Tooltip | tooltip           | Text from the authored `title`, associated using `aria-describedby` |

- [x] Accessibility specialists reviewed the generated description and role, including existing descriptions.

## Screen readers

- [x] Human announcement checks were confirmed complete verbally. See the manual review matrix for scope and the review note for details not supplied.

## Reflow, motion, forced colors, contrast, and localization

- [x] Positioning and readability at 400% zoom and 320px reflow, including viewport edges. Automated: when no side fits, the tooltip opens below the trigger without covering it or starting above the page and normal-flow overflow can be reached by keyboard scrolling; an open tooltip repositions on scroll and resize and fits inside clipping containers when space allows; the arrow tracks the trigger when the body shifts; the hover path holds inside a `scale(0.5)` ancestor. Fixed-position and clipping layouts can still make no-fit overflow unreachable.
- [x] Reduced motion (the tooltip has no animation) and forced colors (system-color border, arrow hidden).
- [x] Contrast of both treatments with design. Default: white text on `text-primary`. Light: `text-primary` on white with a `border-default` border and low elevation shadow. Automated axe checks run on both.
- [x] Long translated content and right-to-left layout.

## Prior verification

- Compared the light and dark variants and authoring guidance with the Tooltip Figma page on 2026-11-19. The design shows matching arrows, a soft shadow, and light tooltips on a dark surface. The docs include its 3:1 surrounding-background guidance.
- The Tooltip Storybook behavior and axe checks and documentation smoke tests ran in Chromium, Firefox, and WebKit on 2026-11-19.
