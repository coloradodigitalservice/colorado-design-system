# Accessibility Evidence: `cods-icon-list`

- **Maturity:** stable
- **Review recorded:** 2026-12-08 (verbal confirmation)

## Review update — 2026-12-08

The requester confirmed completion of manual testing, including screen-reader
review, and the required accessibility-lead and State/domain approvals. Reviewer
names, screen-reader/browser pairings, and individual observations were not
supplied. Promotion to stable was authorized for the 1.0.0 launch on 2026-12-21.

## CODS-P4-021 hardening — 2026-11-20

This first pass records the content and test audit before manual review.

### Documentation page

The `/icon-list/` page now follows the CoDS Website Content outline: lead
description, a Component preview of the **Default** and **With supporting
text** fixture states, the exact generated code for those states (with the
built sprite URL), Component status, then Guidance (When to use as bullets,
Accessibility for icon lists) and Specifications (Elements, Sizes and spacing,
Adding icons, Limitations). The status reports automated axe and human review
results without making a conformance claim.

Removed from the public page: the Examples catalogue, the ComponentSummary
block, the canonical asset list, and right-to-left/translated-content
guidance. The `rtl` fixture state remains in Storybook and the tests. The first
pass reused previously reviewed copy rather than rechecking against Figma.
Icon List has no variants or component custom properties, so the page has no
variant table or variable settings.

The shared preview helper gained optional `spriteUrl` support and strips a
`<div data-cods-fixture-state>` wrapper, matching the change in the open Card
hardening PR (CODS-P4-014), so Icon List previews resolve the built sprite.

### Test audit

| Area                                         | Before | After |
| -------------------------------------------- | ------ | ----- |
| `web-icon-list.spec.ts` (× 3 browsers)       | 1 (3)  | 2 (6) |
| `storybook-icon-list.spec.ts` (Chromium)     | 0      | 1     |
| `web-shared-fixtures.spec.ts` Icon List case | 3      | 3     |
| `storybook-shared-fixtures.spec.ts` states   | 3      | 3     |
| `storybook.spec.ts` Icon List story smoke    | 4      | 4     |
| Unit tests                                   | 0      | 0     |
| Total Playwright runs                        | 13     | 17    |
| Lines of component spec code                 | 81     | 147   |

Lines after include the 52-line shared `icon-list-checks.ts` helper.

Decisions:

- **Split:** the single page test is now a page-outline test (headings,
  preview states, status wording, exclusions, list semantics, decorative icons
  absent from the accessibility tree, sprite loads, 320px reflow, axe) and a
  layout test (icon size, gap, first-line alignment, supporting text).
- **Moved:** right-to-left layout geometry moved to
  `storybook-icon-list.spec.ts` because the `rtl` state is no longer on the
  public page. It now runs in Chromium only.
- **Removed as fixture restatement:** raw `role="list"`, `aria-hidden`, and
  `focusable` attribute checks and the default item count. They are replaced
  by computed checks (list role and no `img` role in the accessibility tree),
  and the docs drift check already fails on markup drift.
- **Removed as same CSS rule:** the 1280px viewport; 768px covers the same
  `width >= 48rem` rule. 320px and 767px cover the narrow rule.
- **Removed as obsolete:** the legacy heading list (Examples, Summary, Anatomy
  and markup, and so on).
- **Added:** status wording, public-page exclusions, and a check that preview
  icons load from the built sprite.
- **Kept:** every geometry assertion (size, 12px gap, text offset, first-line
  alignment), supporting-paragraph spacing and type, 320px reflow, axe, and the
  shared fixture and story smoke checks. Icon List has no controller, so no
  no-JS test is needed.

### Automated results

Base commit `9f759ee` (`origin/main`). Local Node was 26.5.0 (nvm unavailable;
`.nvmrc` pins 24.21.0).

- `pnpm exec playwright test --config config/playwright.built-files.ts`
  with the Icon List web, Storybook, and shared cases: 17 passed in Chromium,
  Firefox, and WebKit. Firefox needed the `CFFIXED_USER_HOME` workaround from
  `tests/README.md`.
- `pnpm build` passed, including the docs output drift check for the curated
  preview.

### Manual review matrix

The verbal confirmation covers the documented review scope: default, long
content, and right-to-left states on the preview and in Storybook.

- [x] Screen-reader review covered list announcements, item count, reading
      order, and decorative icon exclusion.
- [x] Readability without icons, the sprite, or CSS, and text contrast.
- [x] Long items, narrow screens, and actual 400% browser zoom.
- [x] Visible focus and keyboard operation for links in list content.
- [x] Forced colors, right-to-left mirroring, and translated long text.
- N/A — the component has no animation or reduced-motion behavior.

## Keyboard and focus

The component has no interactive controls or focus management. Links placed in
list content retain their native keyboard behavior and focus styles.

Automated browser checks passed in Chromium, Firefox, and WebKit on 2026-11-02. Firefox used the repository-documented temporary home workaround.

## Naming and roles

The fixture uses native unordered lists and list items. Icons have `aria-hidden="true"` and `focusable="false"`; the text conveys each item's meaning.

## Zoom and reflow

- [x] At a 320px viewport, the documentation page had no horizontal overflow in Chromium, Firefox, and WebKit.

The automated checks supplement the confirmed human review and do not establish
conformance for consuming pages.
