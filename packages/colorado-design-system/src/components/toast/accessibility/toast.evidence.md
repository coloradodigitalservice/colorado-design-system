# Accessibility Evidence: `cods-toast`

- Maturity: stable (`0.x`).
- Review recorded: 2026-12-11, by verbal confirmation.
- Tracking: CODS-P3-034, CODS-P4-035.

## Manual review and approval — 2026-12-11

Verbal confirmation covered manual testing for all fixture states, State
accessibility review, design approval of the basic, icon, and Undo treatments
and their contextual fallback, State domain acceptance, and client sign-off.
Reviewer names, the tested revision, browser and assistive-technology versions,
and individual observations were not provided. This record is not a claim that
every use of the component meets accessibility requirements.

### Stabilization validation

On Node 24.21.0, 67 Toast unit and component-fixture tests passed. The scoped
Playwright run passed all 75 tests: Toast, canonical fixtures, and shared
section navigation in Chromium, Firefox, and WebKit, plus the Toast Storybook
checks in Chromium. The workspace build, lint, type check, formatting check,
and Astro validation passed.

## CODS-P4-035 hardening — 2026-11-25

Developer first pass, based on main `f92de13`.

### Documentation and test audit

The page presents the default, icon, and action fixture states, their generated HTML, status, guidance, and controller setup. The examples retain contextual feedback and Undo.

| Area                                    | Before |  After |
| --------------------------------------- | -----: | -----: |
| Toast unit cases                        |      8 |      8 |
| Web browser cases (three engines)       | 12 × 3 | 14 × 3 |
| Storybook browser cases (Chromium)      |      9 |      9 |
| Shared web fixture case (three engines) |  1 × 3 |  1 × 3 |

Kept all existing behavior, focus, geometry, and copied-example checks; none were shown to be duplicates. Updated the copied-example and preview selectors for the new layout and added page-outline and complete copied-example checks. No tests were moved or removed. The shared legacy documentation-heading spec did not include Toast.

### Automated results

- `pnpm exec vitest run packages/colorado-design-system/src/components/toast/toast.test.ts`: 8 passed; `pnpm test`: 383 passed.
- `pnpm check:workspace`, `pnpm --filter @cods-internal/web validate`, `pnpm lint`, `pnpm typecheck`, and `pnpm format:check`: passed.
- `pnpm build`: exited 0; the declaration generator reported an existing Tooltip TS7022 diagnostic at `tooltip.ts:148`. The web build and its static documentation checks passed again after the page edits.
- The browser counts above reflect test discovery for the developer first pass, not execution.
- Those commands used Node 26.5.0 rather than the repository-pinned 24.21.0.

## Keyboard and focus

- [x] Tab and Shift+Tab order and exit from the notification area; Enter and Space activation of native buttons.
- [x] Focus visibility and obscuration across fixture states. On 2026-11-23, 320 x 256 browser tests verified that the contextual Undo is not covered in Chromium, Firefox, and WebKit, and that stacked toast controls remain keyboard reachable in Chromium.
- [x] The shared focus color measured about 1.90:1 against the toast surface. Dismiss and action controls now use the `color.focus-toast` outline (blue/20 on `surface/toast/default`), approved by design and accessibility in review. `references/contrast-pairs.json` checks it at 3:1 or more, and a browser test measures the computed outline against the toast background for both controls.
- [x] Focus stays with the current control when a message appears; dismissal, stacked items, and missing or removed return targets were in scope. Unit tests check that showing a message does not move focus and that dismissing a focused message returns focus to the supplied trigger.

## Names and roles

| Element             | Role   | Name source                     |
| ------------------- | ------ | ------------------------------- |
| Notification area   | region | Authored `aria-label`           |
| Dismiss control     | button | Consumer-supplied visible label |
| Action control      | button | Consumer-supplied action label  |
| Polite announcement | status | Message text                    |
| Urgent announcement | alert  | Message text                    |

Error-severity notifications must use `urgency: 'assertive'`; the documentation states this requirement.

- [x] Accessibility review of naming, roles, and announcement semantics.

## Screen readers

- [x] Human screen-reader review, including first, repeated, simultaneous, polite, and urgent messages; interruption, order, duplicate announcements, and control discoverability. The pairing and announcement details were not supplied with the verbal confirmation.

## Reflow, motion, forced colors, and localization

- [x] Contrast, 400% zoom, 320px reflow, and obscuration on narrow screens.
- [x] Reduced motion suppresses the entrance animation.
- [x] Forced colors and focus visibility in high contrast.
- [x] Long translated messages and labels, wrapping, and right-to-left layout.

## Timing and progressive enhancement

- [x] Timing, hover and focus pause, persistent actions, controller lifecycle, and timer cleanup.
- [x] The no-JavaScript exception was accepted for supplemental notifications only. Without JavaScript, the toast area cannot issue notifications. The consumer must keep the same information and actions available in context even if the notification script does not run.

Timeouts are optional, default off, and pause on hover and focus. A timeout
minimum does not make information or actions accessible. The component cannot
enforce that equivalent information and actions stay available in context.

## Open items

None. The usage limitations above still apply.
