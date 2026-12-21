# Accessibility Evidence: `cods-side-navigation`

- **Maturity:** stable
- **Review recorded:** 2026-12-21 (verbal confirmation)
- **Related component metadata:** `side-navigation.metadata.json`

The documentation preview passed axe and a forward keyboard step in Chromium,
Firefox, and WebKit on 2026-12-15. The Storybook fixture passed axe in Chromium;
its accessible roles and names were inspected in Firefox.

On 2026-12-21 the requester confirmed the manual checks below, including human
screen-reader testing, and State accessibility-owner sign-off. Reviewer names,
screen-reader/browser pairings, and individual observations were not supplied.

## Keyboard

- [x] Links are reachable in visual and DOM order and focus can leave.
- [x] Tab and Shift+Tab move between links and Enter follows a link.

## Focus

- [x] Focus visibility and obscuration were reviewed.
- N/A — This static navigation does not move focus or open and close content.

## Naming and roles

| Element    | Role       | Accessible name source       |
| ---------- | ---------- | ---------------------------- |
| Navigation | navigation | Author-supplied `aria-label` |
| Link       | link       | Link text                    |

- [x] The navigation name, link names, and current-page state were reviewed.

## Screen reader verification

- [x] Human screen-reader review was confirmed. No specific announcement is
      claimed.

## Zoom and reflow

- [x] The review covered 400% zoom and 320px-equivalent reflow.

## Motion

- N/A — The component has no animation.

## Forced colors / high contrast

- [x] The review covered links, current-page state, and focus in forced colors.

## Localization

- [x] The review covered wrapping of long and translated labels and
      right-to-left layout.
