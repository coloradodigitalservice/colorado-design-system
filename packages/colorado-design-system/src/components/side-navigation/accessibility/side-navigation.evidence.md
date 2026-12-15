# Accessibility Evidence: `cods-side-navigation`

**Component maturity at time of review:** experimental  
**Reviewer:** Automated review in progress  
**Date:** 2026-12-15  
**Related component metadata:** `side-navigation.metadata.json`

The documentation preview passed axe and a forward keyboard step in Chromium,
Firefox, and WebKit on 2026-12-15. The Storybook fixture passed axe in Chromium;
its accessible roles and names were inspected in Firefox. These checks do not
complete the manual review below.

## Keyboard

- [ ] Verify every link is reachable in visual and DOM order and focus can leave.
- [ ] Verify Tab and Shift+Tab move between links and Enter follows a link.

## Focus

- [ ] Verify focus is visible and not obscured.
- N/A — This static navigation does not move focus or open and close content.

## Naming and roles

| Element    | Role       | Accessible name source       |
| ---------- | ---------- | ---------------------------- |
| Navigation | navigation | Author-supplied `aria-label` |
| Link       | link       | Link text                    |

- [ ] Verify the navigation name, link names, and current-page state.

## Screen reader verification

- [ ] A human reviewer must test and record screen-reader and browser pairings and observed announcements.

## Zoom and reflow

- [ ] Verify 400% zoom / 320px-equivalent reflow.

## Motion

- N/A — The component has no animation.

## Forced colors / high contrast

- [ ] Verify links, current-page state, and focus in forced colors.

## Localization

- [ ] Verify long and translated labels wrap.
- [ ] Verify right-to-left layout.

## Open items

- Complete keyboard, focus, reflow, forced-colors, and localization checks in Chromium, Firefox, and WebKit.
- Human screen-reader testing and State accessibility review are pending.
