# Accessibility Evidence: `cods-in-page-alert`

**Component maturity:** stable

**Reviewer:** Automated and developer verification; human review confirmed verbally

**Date:** 2026-10-13

**Related component metadata:** `in-page-alert.metadata.json`

## Manual review and approval — 2026-12-08

The requester confirmed completion of the manual evidence checklist and verbal
approval to stabilize In-Page Alert across all required review areas, including
accessibility and domain acceptance. The completed checklist records that
confirmation; reviewer identities, test environments, and individual observations
were not supplied.

## CODS-P4-023 hardening — 2026-11-20

Developer first pass for Phase 4. This section records the content and
test-audit work and its automated results.

### Documentation page

`apps/web` `/in-page-alert/` now follows the CoDS Website Content outline:
title and description, a curated preview (Info, Success, Warning, Urgent,
Without heading, Without icon) with the exact markup that renders it,
Component Status, Guidance (When to use with a severity table, Writing,
Accessibility), and Specifications (classes, package use, announcing dynamic
updates with an empty live-region example, variable settings, limitations).
The page explains contextual versus sitewide messaging (Site Alert) and states
that dismissal is deferred and not part of this release. The full fixture
catalogue and public localization/RTL guidance were removed from the page; the
heading-only, long-content, Spanish, RTL, focus-visible, dynamic, and remaining
compact/icon-free states stay in Storybook and the tests below. The status makes
no WCAG conformance claim. The shared preview helper now strips this fixture's
`<div data-cods-fixture-state>` wrapper (the same rule as the open Card and
Checkbox hardening PRs), and `check-docs-output.mjs` verifies the preview and
its code block against the canonical fixture.

### Test audit

Counts are Playwright runs from `config/playwright.in-page-alert.ts` (web runs
in Chromium, Firefox, and WebKit; Storybook in Chromium). There are no
In-Page Alert unit tests (the component has no controller); the shared
`web-shared-fixtures.spec.ts` (1 × 3) and `storybook-shared-fixtures.spec.ts`
(20) entries are unchanged.

| Area                              | Before           | After            |
| --------------------------------- | ---------------- | ---------------- |
| `web-in-page-alert.spec.ts`       | 6 tests × 3 = 18 | 6 tests × 3 = 18 |
| `storybook-in-page-alert.spec.ts` | 14               | 16               |
| Total focused browser runs        | 32               | 34               |

Decisions:

- **Replaced:** the docs-catalogue test (20 alerts on the page, the
  "View default HTML" source match, and dynamic roles on the page) became a
  page-outline test: headings, six preview states, no live-region role on
  initial-render previews, status text and links, no localization guidance or
  fixture catalogue, 320px overflow, and axe. Preview code parity is enforced
  by the build check and `web-shared-fixtures.spec.ts`; the dynamic `status` and
  `alert` roles remain asserted by the Storybook dynamic-update tests.
- **Kept in all three browsers (web), now against the preview:** four severity
  colors, distinct shipped icon masks, keyboard focus and the 4px focus ring;
  320px reflow with forced colors and reduced motion; headed, compact, and
  icon-free geometry for the previewed Info, Without heading, and Without icon
  states; and the no-CSS/no-JS fixture test.
- **Moved to Storybook (states not on the page, Chromium only):** RTL border and
  icon placement, 320px reflow of every fixture state (including long-content,
  Spanish, and RTL) under forced colors, and compact/icon-free geometry for the
  Success, Warning, and Urgent variants. These assertions are unchanged; they
  now run in Chromium only.
- **Kept unchanged:** the Site Alert shared error-mapping regression guard, the
  Storybook dynamic-update, all-states axe, and isolated canonical-story tests.
- **Removed:** nothing.

### Automated results

On the CODS-P4-023 working tree, from base `9f759ee`, with Node 26.5.0 (the
pinned 24.21.0 was not installed on this machine; CI uses the pinned version):

- `pnpm exec playwright test --config config/playwright.in-page-alert.ts`: 28
  passed in Chromium, WebKit, and Storybook. Firefox did not launch locally
  ("Could not find profile folder"), the same environment issue recorded
  earlier; CI runs Firefox.
- In-Page Alert entries in `web-shared-fixtures.spec.ts` and
  `storybook-shared-fixtures.spec.ts`: 22 passed (Chromium, WebKit, Storybook).
- `pnpm build`: passed, including the docs output check (36 pages).

### Manual review matrix

Completion was confirmed verbally on 2026-12-08.

- [x] Severity is conveyed without color alone: wording, icon, and boundary
      for Info, Success, Warning, and Urgent, headed and compact, with and
      without icons.
- [x] Initial-render reading order and absence of live announcements; Dynamic
      Status announces politely and Dynamic Alert assertively, without
      duplicate speech or focus movement.
- [x] Heading level and name, body text, and link name and purpose.
- [x] Link keyboard operation and visible focus, not obscured.
- [x] Dismiss naming and focus: not applicable; dismissal is not implemented.
- [x] Message availability without CSS or JavaScript; no lifecycle (static
      component, no controller).
- [x] Contrast, 400% zoom / 320px reflow, narrow screens.
- [x] Reduced motion, forced colors / Windows High Contrast.
- [x] Internal localization and long-text notes (Spanish, Arabic RTL, long
      content).

## Keyboard

- [x] Every interactive element is reachable using only the keyboard, in a logical order.
- [x] No keyboard trap. Automated native-link forward/backward navigation passed in Chromium, Firefox, and WebKit (Option-Tab on macOS WebKit).
- Documented keyboard interactions: Tab/Shift-Tab move between links; Enter activates native links. The Storybook demonstration button uses Enter to update its existing live region. There is no dismiss control or component controller.

## Focus

- [x] Visible focus indication uses approved focus tokens. Browser assertions passed for the 4px outline in Chromium, Firefox, and WebKit.
- [x] Focus is placed predictably on state changes. Dynamic Status and Dynamic Alert Storybook tests passed without moving focus away from the demonstration button in Chromium. Application form-level focus management is consumer-owned.

## Naming and roles

- [x] Accessible name and role documented for every interactive element:

  | Element                        | Role   | Accessible name source                                     |
  | ------------------------------ | ------ | ---------------------------------------------------------- |
  | Action link                    | link   | Visible service-specific link text; native href            |
  | Storybook demonstration button | button | “Show contextual message”; demo-only, not package behavior |

- [x] State roles documented: static default/info/success/warning/urgent notices have no live-region role. Optional headings use native heading semantics; body-only content retains explicit severity wording. Nonurgent dynamic updates use `role="status"`; urgent dynamic messages use `role="alert"`. Consumers mount an empty region before updating its content. CSS icons have no accessible name and supplement explicit text.

## Screen reader verification

- [x] Human screen-reader review completed per verbal confirmation. Screen-reader and browser pairings were not supplied.
- [x] Review covered initial-render reading order and dynamic polite/assertive updates, including duplicate speech and focus disruption. Individual observations were not supplied; automated DOM assertions cannot establish audible announcements.

## Zoom and reflow

- [x] Manual 400% browser zoom review completed per verbal confirmation. Automated 320px reflow passed on the docs page in Chromium, Firefox, and WebKit and for all canonical states in Chromium Storybook.

## Motion

- N/A — component introduces no animation, transition, timeout, or auto-dismiss. Reduced-motion emulation was enabled during the narrow-width browser tests.

## Forced colors / high contrast

- [x] Manual high-contrast review completed per verbal confirmation. Forced-color emulation passed on the docs page in Chromium, Firefox, and WebKit and for all canonical states in Chromium Storybook. System Canvas/CanvasText, LinkText, and Highlight colors are used; severity is independent of color.

## Localization

- [x] Translated-content review completed per verbal confirmation. Long-content, Spanish, and Arabic/RTL examples passed narrow-width overflow checks in Chromium Storybook.
- [x] Bidirectional review completed per verbal confirmation. RTL border and icon positions passed automated assertions in Chromium Storybook. Native language attributes are on translated content only.

## Automated verification — 2026-12-08

- 37 focused browser checks and 23 shared fixture checks passed after merging
  `main`, including Chromium, Firefox, WebKit, and Chromium Storybook.
- The new docs regression covers the Hero subtitle, absence of duplicate lead
  text, and section links to the preview, code, status, guidance, and specifications.

## Earlier automated verification

- Node 24.21.0, pnpm 12.4.2, Playwright 1.64.0, pinned USWDS 3.14.0.
- Workspace/fixture validation, Astro and Storybook validation, token drift, formatting, ESLint, Stylelint, TypeScript, 130 unit tests, all builds, packaged fixture checks, and static consumer output checks passed.
- 22 component browser checks passed: 4 built-docs tests in Chromium, 4 in WebKit, and 14 Chromium Storybook tests. Axe scans have no exclusions or disabled rules. Coverage includes all variants, distinct shipped SVG masks, source parity, isolated canonical stories, dynamic updates, keyboard focus, no-CSS/no-JavaScript semantics, 320px reflow, reduced-motion and forced-color emulation.
- Browser tests route built Astro/Storybook files without starting a local server. Run `pnpm exec playwright test --config config/playwright.in-page-alert.ts` after `pnpm build`.
- Firefox 157 exited before test execution with “Could not find profile folder,” including a retry using an alternate temporary directory. The December verification above supersedes this limitation.
- Component tests used built-file request routing rather than a local preview server.
- CodeRabbit review was attempted but rate-limited. Local diff and rendered component review completed.

## Limitations

Optional dismissal is deferred. Dismissal and persistence are not part of the
stable component contract.

## Follow-up review — 2026-10-21

This section supersedes the earlier Figma-access and Firefox limitations. Figma
frame 3583:10290 and urgent component 3583:10317 were inspected. Headed notices
now use 32px icons with a 12px inset and 12px text gap; compact notices use
24px icons and 8px vertical padding. Heading/body gap remains 8px. The urgent
exclamation-circle now uses shared `warning-circle` rather than `x-circle`.
Four optional icon-free examples and three additional compact examples cover
the Figma structure while retaining explicit severity text. Success extends
Figma's info/warning/urgent set. Metadata records the component engineer and
technical lead ownership roles.

145 unit tests and 29 component browser checks passed, including Chromium,
Firefox, WebKit, and Storybook Chromium. New checks assert headed/compact
padding and icon sizes and icon-free spacing. Builds, token drift, workspace
and Astro/Storybook validation, lint, type checks, fixture and static-consumer
checks passed. Formatting passed excluding the pre-existing unrelated AGENTS.md
change in this review worktree; that file was preserved and not committed.
No local servers were started.

## Review update — 2026-10-26

The CoDS variant is named Urgent and retains the USWDS error class. The shared USWDS error artwork now maps to Phosphor `warning-circle`; the comparison image was refreshed. At the time of this review, Site Alert examples used `usa-site-alert--no-icon` and their icons were hidden in Chromium and WebKit. Success uses supplemental aliases for the existing green surface and state colors. Text, links, and the accent passed the recorded contrast checks.

The built-file suite passed 26 checks in Chromium, WebKit, and Storybook Chromium, including forced-color emulation. Firefox could not find its profile folder in this run; see the December verification above.

## Site Alert update — 2026-10-27

Site Alert now uses a visible emergency icon. Informational and warning alerts are text-only; the `usa-site-alert--no-icon` class is no longer used in its examples. See [Site Alert evidence](../../site-alert/accessibility/site-alert.evidence.md) for the current review.
