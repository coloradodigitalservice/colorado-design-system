# Accessibility Evidence: `cods-in-page-navigation`

**Component maturity:** stable

**Review history:** Automated source-level checks on 2026-10-28, followed by
manual review and accessibility-lead approval confirmed verbally on 2026-12-11.

**Related component metadata:** [`in-page-navigation.metadata.json`](../in-page-navigation.metadata.json)

## Manual review and stabilization confirmation — 2026-12-11

The user confirmed completion of manual testing, content updates, and test
revisions, confirmed that the required accessibility lead reviewed and
approved the evidence, and authorized stabilization. The confirmation was
verbal. Reviewer identities, test environments, screen-reader/browser
pairings, and individual observations were not supplied. No unresolved
findings were reported.

The documentation page now uses the shared Hero for its title and description
without repeating the description in the body. Its **Page sections** navigation
links to the preview, code, status, guidance, and specifications separately from
the **On this page** navigation inside the preview.

Validation against the merged `main` (`1899ca2`) used Node 24.21.0 and pnpm
12.4.2. The repository checks passed with the browser run scoped to the
In-Page Navigation, shared fixture, and shared Hero specs: 384 unit tests and
107 browser tests passed. The browser run covered Chromium, Firefox, and
WebKit for the docs, and Chromium for Storybook. It included axe, 320px
reflow, keyboard and no-JavaScript navigation, and current-section updates.

## CODS-P4-024 hardening — 2026-11-20

Developer first pass for Phase 4. This section records the content and
test-audit work and its automated results at that time.

### Documentation page

`/in-page-navigation/` now follows the CoDS Website Content outline: title and
description, a curated preview of the `default` fixture state (the navigation
plus the three sections it links to, so preview links jump to displayed target
content), the exact code that renders it, and Component Status. At the time,
the status reported that axe passed for the preview and made no conformance
claim.

Guidance covers when to use, writing labels, and accessibility (landmark name,
keyboard, `aria-current="location"`, no focus movement, labeled target
sections, sticky-header and smooth-scrolling notes). Specifications cover
classes and attributes, linking to sections with stable IDs, responsive
placement, controller setup and events, and limitations including the approved
Type C divergence. The old "Markup and behavior" prose was folded into these
sections. There was no examples catalogue or public localization guidance to
remove. The preview code helper (`apps/web/src/lib/preview-markup.mjs`) now
strips the fixture's `<div data-cods-fixture-state>` wrapper, matching Card's
change in CODS-P4-014.

### Test audit

| Area                                               | Before         | After          |
| -------------------------------------------------- | -------------- | -------------- |
| Unit `in-page-navigation.test.ts`                  | 4              | 4              |
| `web-in-page-navigation.spec.ts`                   | 2 × 3 browsers | 5 × 3 browsers |
| `storybook-in-page-navigation.spec.ts`             | 6              | 2              |
| `web-shared-fixtures.spec.ts` (In-Page Navigation) | 1 × 3          | 1 × 3          |
| Browser spec lines (web + Storybook)               | 41 + 170       | 171 + 73       |

Playwright runs went from 12 to 17 because keyboard and hover checks now run
in Firefox and WebKit as well as Chromium.

Decisions:

- **Moved to the docs page (now in all three browsers):** keyboard order, exit,
  and Enter activation; desktop hover colors and no hover change at mobile
  width. These are engine-sensitive and ran only in Chromium in Storybook.
  The keyboard test uses Option+Tab in macOS WebKit, as the other link tests do.
- **Consolidated:** the Storybook canonical current-section test (scroll to the
  second section, then to the page end) merged into the web current-section
  test, which now also checks the page-end case and that only one link is
  current.
- **Removed as duplicates:** the Storybook canonical test's axe scan (the page
  outline test scans the whole page at 320px) and the Storybook "authored links
  work without enhancement" test (identical to the web no-JS test, which now
  also checks that no link is marked current without JavaScript and that the
  target section is in the viewport).
- **Added:** a page-outline test (headings, single preview state, review
  status wording, USWDS link, no localization text or fixture wrapper, 320px
  reflow, axe).
- **Kept in Storybook (Chromium only):** the short-final-section and
  gap-after-section scroll regressions. They restyle the whole story to set up
  scroll geometry and guard past controller defects.
- **Kept unit tests:** all four protect distinct behavior: lifecycle,
  coalesced updates, event detail, focus preservation and authored-state
  restore; the short final section rule; listener removal after the root moves
  documents; and invalid markup leaving every link untouched.

### Automated results

Base commit `9f759ee` (`origin/main`). Node 26.5.0 locally; Node 24.21.0 was
not installed.

- `pnpm exec vitest run packages/colorado-design-system/src/components/in-page-navigation`: 4 passed.
- `pnpm build`: passed, including the docs output check.
- `pnpm exec playwright test --config config/playwright.built-files.ts` for the
  In-Page Navigation web and Storybook specs and `web-shared-fixtures.spec.ts`:
  64 passed in Chromium, WebKit, and Storybook.
- Firefox would not launch on this machine (known local profile issue); CI
  covers Firefox.

## Manual review checklist

Completion for the default navigation and the no-JavaScript example was
confirmed verbally. The checklist records that confirmation, not individual
observations or test environments.

- [x] Keyboard: Tab and Shift+Tab reach each link in order and leave the
      navigation; Enter jumps to the matching section.
- [x] Jump targets: each link moves to its section, the section heading is
      visible and not obscured, and the URL fragment updates.
- [x] Current-section state: `aria-current="location"` follows scrolling and
      the current link is visible without relying on color.
- [x] Focus indicators and focus preservation during scrolling and
      current-section updates.
- [x] No-JS and lifecycle fallback: links work without JavaScript; after
      destroy, authored `aria-current` values return and listeners stop.
- [x] Screen-reader review of landmark, link and section names, and
      current-section announcements.
- [x] Contrast, 400% zoom / 320px reflow, and narrow screens.
- [x] Reduced motion: the component adds no animation or smooth scrolling.
- [x] Forced colors: focus and current-state indicators remain visible.
- [x] Localization: long translated labels wrap, and right-to-left layout
      keeps the border on the inline start side.

## Keyboard

Tab and Shift+Tab move through the native links and leave the navigation.
Enter follows the focused link. Source-level tests with the full compiled
Sass passed first-link Tab/Enter and no-JavaScript anchor navigation in
Chromium and WebKit on 2026-10-28. Firefox could not launch at the time.

## Focus

The controller does not move focus. Native links retain browser focus
behavior, and the component styles their focus indicator.

## Naming and roles

| Element        | Role       | Accessible name source                                              |
| -------------- | ---------- | ------------------------------------------------------------------- |
| Navigation     | navigation | `aria-label`                                                        |
| Section link   | link       | Link text; `aria-current="location"` identifies the current section |
| Target section | region     | `aria-labelledby` references the section heading                    |

## Screen reader verification

- [x] Manual screen-reader verification was verbally confirmed. The
      screen-reader/browser pairing and observed announcements were not
      supplied with the confirmation.

## Zoom and reflow

Isolated source-level automated checks found no horizontal overflow at 320px in
Chromium and WebKit on 2026-10-28. Firefox could not launch at the time. Actual
400% zoom and translated text are covered by the verbal manual confirmation.

## Motion

N/A — the controller requests no animation or smooth scrolling. Consumer
page styles can affect anchor scrolling.

## Forced colors / high contrast

Source-level testing found a visible focus outline in forced colors in
Chromium and WebKit on 2026-10-28. The verbal manual confirmation covers the
focus and current-state indicators.

## Localization

The verbal manual confirmation covers wrapping of long and translated labels
and right-to-left layout, where the link border stays on the inline start side.

## Automated checks

- Isolated source-level axe checks passed in Chromium and WebKit on 2026-10-28. These did not exercise the built package or Storybook. Firefox failed to launch.
- The three focused Storybook interaction checks, including the scroll-gap regression and axe scan, passed in Chromium and WebKit on 2026-10-28 using preview-only assets. This preceded the State approval of the USWDS divergence on 2026-11-11, now recorded in the component metadata.

## Open items

- None reported.
