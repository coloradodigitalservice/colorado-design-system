# Accessibility Evidence: `cods-modal`

- Maturity: stable (`0.x`).
- Review recorded: 2026-12-12, by verbal confirmation.
- Tracking: CODS-P3-033, CODS-P4-028.

## Manual review and approval — 2026-12-12

Verbal confirmation covered the corrected revision, including the manual
checks below, State accessibility review, design approval of the existing
USWDS overlay, technical and domain acceptance, and client sign-off.
Reviewer names, browser and assistive technology versions, and individual
screen-reader observations were not supplied.

QA found that clicking the forced-action backdrop moved focus to the page,
leaving the dialog open. The regression failed in Chromium, Firefox and WebKit
before the fix. The overlay now receives the press without moving focus or
dismissing the dialog. In all three engines, the browser test verified focus
on each choice after a backdrop click, wrapping with Shift+Tab and Tab,
activation with Enter, and focus return to the trigger. The dismissible
variant still closes on a backdrop click.

## CODS-P4-028 hardening — 2026-11-25

### Documentation page

The page now shows the default, forced-action, and large canonical fixture states
with their generated code, status, guidance, and specifications. It retains the
reviewed Phase 3 guidance and controller, sprite, ID, and lifecycle instructions.
The status reports the review, not a conformance guarantee.

### Test audit

| Area                            | Before      | After       |
| ------------------------------- | ----------- | ----------- |
| Modal unit cases                | 16          | 16          |
| Modal web tests, three engines  | 10 × 3 = 30 | 11 × 3 = 33 |
| Modal Storybook tests, Chromium | 3           | 3           |
| Shared web fixture test         | 1 × 3 = 3   | 1 × 3 = 3   |

Kept all existing tests: they protect distinct close paths, focus, geometry,
forced colors, teardown, duplicate IDs, and Storybook navigation, including
regressions from PR #95. No identical assertions warranted removal or movement.
Added a page structure and status check across all three web engines. The shared
fixture test now checks curated code and status. The legacy documentation spec
had no Modal entry. The build checks generated preview markup against fixtures.

### Automated results

- Base: `f92de13` (main). `pnpm exec vitest run packages/colorado-design-system/src/components/modal/modal.test.ts`: 16 passed.
- `pnpm check:workspace`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, web validation during the build, and `pnpm exec vitest run tests/component-fixtures.test.ts` (59 cases) passed.
- `pnpm build` passed, including the generated documentation output check.
- Checks used Node 26.5.0; the pinned Node 24.21.0 was unavailable locally. The package build emitted an existing Tooltip TS7022 diagnostic.
- On 2026-12-12, Node 24.21.0: 75 unit and fixture cases passed. All 39 Modal browser cases passed (33 web, 3 shared fixture and 3 Storybook).

### Manual review matrix

- [x] Dialog role, name, description and forced-action choices with screen readers.
- [x] Initial focus, tab order, focus trap, background exclusion and focus return, including Safari with and without macOS full keyboard access.
- [x] Escape, backdrop, close button and action paths; forced-action safeguards and an available way forward.
- [x] Scrolling, long content, 400% zoom, 320px reflow and contrast.
- [x] Reduced motion and forced colors, including the dialog boundary and icon.
- [x] Lifecycle: open, close, destroy, reinitialize and navigate between stories; no stranded background lock.
- [x] No-JavaScript content in context, localization, translated close label, RTL and long text.
- [x] Design review of the token inventory, overlay and layout; State domain and client acceptance.

## Keyboard and focus

- [x] Focus moves into the dialog on open, stays inside while open and returns to the trigger on close.
- [x] `Escape` closes the dismissible variant and is ignored by the forced-action variant.
- [x] USWDS's focus trap wraps from the last tab stop to the first with `Tab` and from the first to the last with `Shift+Tab`. Both directions are asserted in Chromium, Firefox and WebKit.
- [x] Safari keyboard navigation was included in manual review. With some macOS keyboard settings, WebKit omits buttons from sequential focus navigation, so automated tests exercise wrapping from the end points.

## Names and roles

| Element            | Role   | Name source                                            |
| ------------------ | ------ | ------------------------------------------------------ |
| Dialog wrapper     | dialog | `aria-labelledby` pointing at the dialog heading       |
| Dialog description | —      | `aria-describedby` pointing at the description element |
| Trigger            | button | Visible button text                                    |
| Close button       | button | `aria-label` ("Close this window")                     |
| Dialog actions     | button | Visible button text                                    |

- [x] USWDS moves `id`, `aria-labelledby` and `aria-describedby` from the authored dialog onto the wrapper it builds, and sets `role="dialog"` and `aria-modal="true"` while open.
- [x] Axe passed on the documentation page with a modal open in Chromium, Firefox and WebKit, and on the Storybook fixture in Chromium.

## Screen readers

- [x] Human review covered the dialog announcement, description, forced-action choices and focus return. The matrix called for NVDA or JAWS and VoiceOver. The exact pairings and announcements were not provided with the verbal confirmation.

## Reflow, motion, forced colors and localization

- [x] Automated 320 CSS-pixel reflow passed with the large variant open in Chromium, Firefox and WebKit. Manual review covered 400% zoom.
- [x] Forced colors removes the elevation shadow, so the dialog uses a `CanvasText` border under `forced-colors: active` and the close icon uses `ButtonText`. Browser tests cover the border in all three engines.
- [x] Reduced motion was reviewed. CoDS adds no open or close animation.
- [x] Review covered long text, translations and right-to-left layout. Consumers must translate the close button's `aria-label`.

## Reviewed design decisions and limitations

- **Checked against Figma Modal in dev mode** (page node `3381-4959`; desktop forced-action variant `4722-7208`, mobile forced-action variant `4722-7149`). Desktop variants: 480px wide, a 40px top spacer row (12px above the 24px close icon, 4px below it), then content padded 4px top, 32px at the sides and 32px at the bottom (a 416px text area). Mobile variants: 343px wide at a 375px viewport (16px page gutters, so 288px at 320px), a 48px top spacer, 32px side and bottom padding, and full-width, equal-width stacked actions. Both: 24px between heading, description and actions; `--cods-radius-lg` (8px); `surface/modal` background; `elevation-mid` shadow (`0 8px 16px rgba(0,0,0,0.12)`); a filled primary action beside an outline secondary action; and a 24px `x-mark` icon in `icon/action/link/secondary`, 12px from the top and end edges. The forced-action variant keeps the top spacer although it has no close button. The reviewed token inventory includes elevation, shadow and secondary-icon tokens.
- **Overlay color.** Figma defines no Colorado overlay or scrim token. The approved implementation retains the USWDS default rather than hard-coding a replacement.
- **Triggers are buttons, not anchors.** USWDS's own example markup uses `<a href="#id">`, which its behavior converts to `role="button"` and binds a `preventDefault` listener that its teardown never removes. CoDS uses a supported `<button>` trigger and retains the USWDS controller and focus trap.
- **The dialog is relocated on init.** USWDS appends the dialog to `document.body` so the rest of the page can be hidden from assistive technology. Consumers styling or querying ancestors of the authored dialog need to know this; it is documented on the public page.
- **Programmatic close activates no action.** `closeModal()` and `destroyModal()` close through the same USWDS path as `Escape`, so they never run an action's handler and still work when an action is disabled. Unit tests assert that neither clicks an action.
- **Teardown removes USWDS's trigger listeners itself.** USWDS 3.14.0's `teardown` looks triggers up by the dialog id after setup has moved that id onto the wrapper, so it unbinds nothing; a click on a destroyed trigger would then lock and hide the page. The controller unbinds them and removes the trigger id USWDS generates. Unit tests cover a post-destroy click and an open, close, destroy and re-initialize round trip.
- **Duplicate ids are rejected.** A dialog whose id, heading id or description id is not unique on the page is not enhanced, because USWDS would resolve the wrong element and lock the page with no visible dialog. If a copy with the same id is added after initialization, the existing trigger warns and refuses to open instead of resolving the copy.
- **Nested and stacked modals are out of scope** for `1.0.x` and are untested. The controller enhances one dialog per root.
- Without JavaScript the dialog content stays inline and the trigger is inert, so `progressiveEnhancement` is `partial`. Content must still make sense in place.
