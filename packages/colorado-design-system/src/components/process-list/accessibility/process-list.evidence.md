# Accessibility Evidence: `cods-process-list`

**Component maturity at time of review:** stable

**Reviewer:** User verbal confirmation.

**Date:** 2026-12-09

**Related component metadata:** `process-list.metadata.json`

## Manual review and stabilization confirmation — 2026-12-09

The user confirmed verbally that content updates, test revisions, and manual
testing were complete, stated the component was ready to be marked stable, and
authorized stabilization. This confirmation covers the manual checklist
below. The user's identity, screen-reader and browser pairings, individual
observations, and approval details were not supplied; none are inferred here.
No unresolved accessibility findings were reported.

### Stabilization verification — 2026-12-09

- `pnpm build`: passed, including token, design-system, web, and Storybook builds.
- `pnpm fixtures:validate` and `pnpm exec vitest run
tests/component-fixtures.test.ts`: passed; 59 tests.
- `pnpm --filter @cods-internal/web validate`: passed with 0 errors, warnings,
  or hints.
- `pnpm exec playwright test --config config/playwright.built-files.ts
tests/browser/web-process-list.spec.ts
tests/browser/storybook-process-list.spec.ts
tests/browser/web-shared-fixtures.spec.ts`: 108 passed in Chromium, Firefox,
  WebKit, and Storybook.
- `pnpm typecheck`, `pnpm lint`, and `pnpm format:check`: passed.

## CODS-P4-029 hardening — 2026-11-20

Developer first pass for Phase 4; this section records the content and
test-audit work and its automated results before the user's stabilization
confirmation.

### Documentation page

`apps/web` `/process-list/` now follows the CoDS Website Content outline: title
and description, a curated preview (Default, Long steps with a nested list,
Step with an alert) with the exact markup that renders it, Component Status,
Guidance (When to use as bullets, since Process List has no variants; Writing;
Accessibility), and Specifications (elements, step numbers and connector,
assets and progressive enhancement, limitations). The guidance now states the
boundary with interactive step navigation: Process List is static and has no
current, completed, or linked steps. The full fixture catalogue and public
localization/RTL guidance were removed from the page; the three-, four-, and
five-step and right-to-left states remain in Storybook and the tests below.
The page status makes no conformance claim. Copy was carried over from the
reviewed first-pass page. The user later confirmed the content work was
complete; no separate Figma comparison details were supplied.

The preview needs the icon sprite, so `ComponentPreview.astro` and
`preview-markup.mjs` gained the optional `spriteUrl` support from CODS-P4-014
(Card, PR #110), and `check-docs-output.mjs` and `web-shared-fixtures.spec.ts`
pass that URL when comparing the preview code with the fixture. The code block
therefore shows the built sprite URL, as the Card page does.

### Test audit

| Area                                            | Before                | After                 |
| ----------------------------------------------- | --------------------- | --------------------- |
| Unit tests (Process List is static; none exist) | 0                     | 0                     |
| `web-process-list.spec.ts`                      | 5 tests × 3 = 15 runs | 7 tests × 3 = 21 runs |
| `storybook-process-list.spec.ts` (Chromium)     | 1                     | 3                     |
| `web-shared-fixtures.spec.ts` (process-list)    | 1 × 3 = 3             | 1 × 3 = 3             |
| `web-component-docs.spec.ts` (process-list)     | 0                     | 0                     |

Decisions:

- **Moved:** step count, icon, and structure checks for the three-, four-, and
  five-step and right-to-left states, the right-to-left icon gap at 320px, and
  their no-styles native-numbering alignment now run against Storybook
  `all-states`, because the public page no longer shows those states. They now
  run in Chromium only (previously Chromium, Firefox, and WebKit). The
  previewed states (default, long-content, with-alert) keep the same checks in
  all three engines.
- **Split:** the first web test now has a page-outline test (headings, status,
  links, no fixture catalogue or RTL copy, 320px reflow, axe) and a preview
  structure test (order, numbering, decorative icons, nested list, icon size and
  gap). The old test checked the legacy headings, which no longer exist.
- **Removed as duplicates:** none.
- **Kept:** the narrow-alignment, connector, and forced-colors test; the host
  `[hidden]` reset regression; the consumer native-marker override; and the
  no-JavaScript native-numbering fallback, all now targeting preview states.

### Automated results

Base `origin/main` 9f759ee. Local Node was 26.5.0 (no Node 24.21.0 installed);
CI uses the pinned version.

- `pnpm exec playwright test --config config/playwright.built-files.ts
tests/browser/web-process-list.spec.ts tests/browser/storybook-process-list.spec.ts
tests/browser/web-shared-fixtures.spec.ts tests/browser/web-accordion.spec.ts`:
  83 passed in Chromium, WebKit, and Storybook. Firefox could not launch
  locally (`browserType.launch` failed); CI covers it.
- `pnpm build` (including the docs output check), `pnpm check:workspace`,
  `pnpm fixtures:validate`, `pnpm validate`, `pnpm tokens:check`,
  `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (371 passed),
  `pnpm fixtures:check`, and the static example check passed.

### Manual matrix

The user verbally confirmed that manual testing for these checks was completed
on 2026-12-09. Individual environments and observations were not supplied.

- [x] Ordered-list and step announcements: list length and position are
      announced, and step numbers are not announced twice.
- [x] Heading hierarchy: step headings fit the page outline, and the In-Page
      Alert heading sits one level below its step heading.
- [x] Marker duplication and exclusion: decorative icons are hidden from
      assistive technology; with styles off, only native numbers show.
- [x] Long-step reflow: long content and nested lists at 400% zoom and 320px.
- [x] Meaning without connector styling: steps make sense without the connector
      or icons, including in forced colors.
- [x] Links authored inside steps keep native keyboard and focus behavior.
- [x] Contrast of text, icons, and connector.
- [x] Reduced motion (N/A: no animation) and forced colors.
- [x] Internal localization and long-text notes, including the right-to-left
      state in Storybook.

## Keyboard and focus

- [x] The static component adds no keyboard interaction or focusable controls.
- [x] Links authored inside steps retain native keyboard and focus behavior;
      human completion was verbally confirmed on 2026-12-09.

## Naming and roles

| Element                  | Role                             | Accessible name source                                                                             |
| ------------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------- |
| Process List root (`ol`) | list                             | Native ordered-list semantics; explicit `role="list"` preserves semantics when markers are hidden. |
| Step (`li`)              | list item                        | Native list item semantics; its step heading identifies its content.                               |
| Step heading             | heading                          | Visible heading text in the fixture.                                                               |
| Number icon (`svg`)      | Hidden from assistive technology | Decorative; `aria-hidden="true"` and `focusable="false"`.                                          |

- [x] Accessible names and roles are documented for the component's elements.
- [x] State variations do not add interactive controls or change accessible
      names and roles.

## Screen reader verification

The user confirmed completion of the manual screen-reader review on
2026-12-09. The screen-reader/browser pairing and observed announcements were
not supplied.

- [x] Screen-reader review of list order, step numbers, headings, and
      decorative icons was verbally confirmed.

## Zoom and reflow

- [x] The built documentation page had no horizontal overflow at 320px in Chromium, Firefox, and WebKit on 2026-11-03.
- [x] Human review of actual 400% browser zoom and long-content reflow was
      verbally confirmed on 2026-12-09; environment details were not supplied.

## Motion

- [x] N/A — the component has no animation.

## Forced colors and localization

- [x] Automated forced-colors checks verified connector visibility in Chromium, Firefox, and WebKit emulation on 2026-11-03.
- [x] Automated checks verified native numbering without styles and alert accessibility in the built documentation on 2026-11-03.
- [x] On 2026-11-04, server-free browser tests verified visible decorative numbers with a host `[hidden]` reset, native numbering without styles, and a consumer override restoring native markers without duplicate icons in Chromium, Firefox, and WebKit.

- [x] Human review of forced colors, translated and long content, and
      right-to-left layout was verbally confirmed on 2026-12-09; individual
      results and environments were not supplied.
- [x] Automated layout checks covered the right-to-left example in Chromium, Firefox, and WebKit on 2026-11-03.

## Open items

None reported by the user. Reviewer identity, individual human-test
environments and observations, and approval details were not supplied.
