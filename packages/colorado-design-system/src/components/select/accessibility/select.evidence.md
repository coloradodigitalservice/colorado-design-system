# Accessibility Evidence: `cods-select`

**Maturity:** stable

**Review date:** 2026-12-08

**Related component metadata:** `select.metadata.json`

## Manual review and approval — 2026-12-08

Verbal confirmation received on 2026-12-08 states that all the manual checks
listed below, including screen-reader testing, are complete, the State
accessibility owner reviewed the evidence, required domain approvals are
complete, and stabilization is authorized. Reviewer identities, test
environments, assistive technology versions, and individual observations were
not provided.

Validation on 2026-12-08 using Node 24.21.0:

- The component fixture suite passed 59 tests; the Select packaged-assets test
  passed; `pnpm build` passed, including the docs output check.
- The Select web and Storybook tests and matching shared-fixture tests passed
  (37 browser tests, including additional matching cases), with web coverage in
  Chromium, Firefox, and WebKit.
- Shared documentation preview, Hero, and section-navigation tests passed
  across Chromium, Firefox, and WebKit (105 browser tests).
- Workspace and web validation, formatting, lint, and typecheck passed.

## CODS-P4-032 hardening — 2026-11-19

Developer first pass for Phase 4. This section records the content and
test-audit work and its automated results at that time.

### Documentation page

`/select/` now follows the component page outline: lead description, Component
preview (Default, Disabled, Error, Success fixture states rendered by the shared
`ComponentPreview`), generated Component code, Component status, Guidance (When
to use with native Select versus Combo Box and a state table; Empty option and
placeholder text; Accessibility for Select) and Specifications (Classes,
Required and error states, Variable settings, Values and events, Limitations).
The examples catalogue, public localization/RTL guidance, and review-history
prose were removed; those fixture states remain in Storybook and the tests.
Placeholder is not previewed because its markup is identical to Default.
Component status reported axe results and the review state at that time; it
made no conformance claim. Every class and custom
property was checked against `select.scss` and the fixture. `ComponentPreview`
and the preview helper were copied from CODS-P4-014 so the `<div
data-cods-fixture-state>` fixture wrapper is stripped.

### Test audit

The bar for keeping an assertion was that it tests something CoDS owns.
Select is a native `<select>` with no controller, so re-testing native
selection, validity, and form submission tests the browser, not CoDS.

| Area                                         | Before     | After      |
| -------------------------------------------- | ---------- | ---------- |
| Unit (`packaged-assets.test.ts` Select case) | 1          | 1          |
| `web-select.spec.ts` (tests × 3 browsers)    | 6 × 3 = 18 | 5 × 3 = 15 |
| `storybook-select.spec.ts` (Chromium)        | 1          | 1          |
| `web-shared-fixtures.spec.ts` Select entry   | 1 × 3 = 3  | 1 × 3 = 3  |
| Spec lines (web + Storybook)                 | 259        | 186        |

Decisions:

- **Added:** a page-outline test (headings, preview states and order, review
  status, no localization copy or examples catalogue, axe at 320px). Generated
  code and maturity text are already checked by `web-shared-fixtures.spec.ts`
  and the build's docs output check, so it does not repeat them.
- **Removed as browser behavior:** `selectOption` value changes,
  `validity.valueMissing`/`checkValidity`, clearing the empty option, and the
  `FormData` submission check (disabled controls not submitted). These assert
  native `<select>` behavior with no CoDS code involved.
- **Removed as fixture restatement:** first-option text, error message
  position, required asterisk text, and absence of `usa-form-group--error`.
  The docs output check already fails the build if previewed markup drifts from
  the fixture.
- **Removed:** the no-JavaScript/no-CSS test. Select ships no JavaScript, and a
  native select working without CSS is browser behavior.
- **Removed as duplicates:** the Storybook focus-ring and `selectOption` checks
  (same assertions run in three browsers on the web page); the Storybook fixture
  ID-order check (the story renders the raw fixture, so it compared the fixture
  to itself); the RTL caret-artwork check (RTL uses the same image file as
  Default; the RTL-specific assertion, arrow position, is kept); caret checks
  for Disabled and Error (no state overrides the image); the duplicate
  `background-size` assertion; an `ArrowDown`/`Enter` step that asserted
  nothing; screenshot-only attachments.
- **Consolidated:** the caret artwork test into the Figma geometry test (both
  check static styling of the Default control); the two Storybook tests into one
  at 320px.
- **Moved:** RTL arrow position and long-content reflow to Storybook (Chromium
  only), because those states are no longer on the page.
- **Kept:** accessible name and description wiring, `aria-invalid` on Error and
  not on Success, type-ahead and Escape focus (guards against CoDS interfering),
  the focus ring, disabled tab skip, 320px reflow, forced colors, Figma
  geometry, the shared caret artwork, and axe on the page and all Storybook
  states.

### Automated results

Base commit `ba92348`. `pnpm build` passed (docs output check verified the
curated preview against the fixture). Built-files Playwright run of the Select
web and Storybook specs: 11 passed in Chromium, WebKit, and Storybook. Firefox could not launch locally (`browserType.launch` failure);
CI covers it. `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and
`pnpm --filter @cods-internal/web validate` (0 errors) passed. `pnpm test`:
326 of 328 passed; the two failures are 5-second timeouts in the unrelated
`build/icons.test.mjs` Phosphor generation suite under local load.

### Manual review scope

The verbal confirmation covers these checks for supported variants and states:

- [x] Native keyboard and type-ahead selection, including platform open/close keys.
- [x] Label, selected value, hint, and error announcements.
- [x] Disabled behavior: skipped in tab order, announced as unavailable, not submitted.
- [x] Mobile native picker use (iOS and Android).
- [x] Focus visibility and focus ring on every state.
- [x] Long-option reflow and truncation of long selected text.
- [x] Contrast, 400% zoom / 320px reflow, narrow screens.
- [x] Reduced motion, forced colors.
- [x] Internal localization (Spanish) and RTL (Arabic) notes, and long-text notes.

## Phosphor integration — 2026-10-21

Merged the updated CODS-P3-001 base containing #67. The native control now uses
shared Phosphor Regular `caret-down` artwork instead of its local Figma SVG.
The 24px background box, logical placement, padding, names, native popup, target
size, disabled treatment, and forced-colors native arrow remain unchanged.
A token-verified `#1b1b1b` generated variant preserves the original foreground:
standalone background SVGs cannot inherit the select’s currentColor, and native
select pseudo-element masks are unreliable across browsers.

Comparison at 16px/24px found matching weight, silhouette, optical alignment,
viewBox scaling, and control spacing. Normalized bounds differ below 0.0007px
at 24px due to export precision; cubic/arc rasterization changes edge antialiasing
on 8/14 pixels, respectively. Pixel identity is not claimed. Original commit,
asset hash, shared source hash, and comparison are in `icons.provenance.json`.
The current Figma page was revisited in Chrome’s Aten profile; recorded original
exports supply the precise geometry comparison.

Automated results are recorded below.

## Keyboard

- [x] Keyboard reachability and logical order. Chromium, Firefox, and WebKit tests verify label focus, type-ahead selection, and forward tab navigation past the disabled control. Human native-popup review was verbally confirmed.
- [x] No keyboard trap. Chromium, Firefox, and WebKit verify Escape preserves control focus and Tab leaves the control; human review was verbally confirmed.
- [x] Documented keyboard interactions: Tab/Shift+Tab traverse controls; native arrow keys and type-ahead select options; platform open/close keys include Space, Enter, Alt+ArrowDown, and Escape. Type-ahead, Escape, and Tab were tested in Chromium, Firefox, and WebKit. Headless macOS popup arrow navigation did not reliably commit a changed option; human platform review was verbally confirmed. There are no event handlers, controller, or ARIA popup replacements.

## Focus

- [x] Visible focus indication uses approved focus tokens. Chromium, Firefox, and WebKit computed styles verify the solid 4px Colorado ring; forced-colors tests verify a solid outline. Human visual review was verbally confirmed.
- [x] Focus is placed predictably. Chromium, Firefox, and WebKit keep focus on the select after Escape, and native disabled behavior skips the control. No script moves focus; dynamically inserted errors and application validation focus policy are consumer responsibilities. Native popup review was verbally confirmed.

## Naming and roles

- [x] Accessible name and role documented for each interactive element. Fixture-derived DOM checks and axe pass in Chromium, Firefox, and WebKit.

  | Element/state                                          | Role                                             | Accessible name source / description                                                                     |
  | ------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
  | Default, focus-visible, disabled, placeholder, success | Native single-choice combobox                    | Visible “County” label via `for`/`id`; associated hint via `aria-describedby`                            |
  | Error                                                  | Native single-choice combobox, required, invalid | “County” label, native `required`; hint and “Please select a county to continue.” via `aria-describedby` |
  | Long content                                           | Native single-choice combobox                    | Expanded visible county label and explanatory hint                                                       |
  | Spanish                                                | Native single-choice combobox                    | Visible “Condado” label; Spanish hint; `lang="es"`                                                       |
  | Arabic                                                 | Native single-choice combobox                    | Visible Arabic label and hint; `lang="ar"`, `dir="rtl"`                                                  |
  | Options                                                | Native option                                    | Visible option text; browser exposes selected value                                                      |

- [x] Naming across state variations: disabled remains named, placeholder retains the visible label, error has both description references, success uses an explicit success hint. Chromium, Firefox, and WebKit checks pass; human screen-reader review was verbally confirmed.

## Screen reader verification

- [x] Human screen-reader review was verbally confirmed; screen-reader and browser pairings and versions were not provided.
- [x] Review of name, selected value, required/invalid/disabled states, and hint/error/success descriptions was verbally confirmed. Individual observations were not provided.

## Zoom and reflow

- [x] 400% zoom and 320px reflow were verbally confirmed. Chromium, Firefox, and WebKit pass 320px component overflow checks, including expanded labels and hints. Native selected text can truncate; long option readability in the platform popup was included in the confirmed review.

## Motion

- N/A — no component animation or transition. Source inspection and reduced-motion browser runs cover the static component; platform popup motion is browser/OS owned.

## Forced colors / high contrast

- [x] Chromium, Firefox, and WebKit emulation confirms the CSS restores the native arrow (`appearance: auto`, no background image), preserves a focus outline, and uses system colors. Human forced-colors review was verbally confirmed; the environment was not provided. Error and success wording conveys state independently of the colored border.

## Localization

- [x] String expansion: long-content and Spanish fixtures wrap labels/hints without component overflow at 320px in Chromium, Firefox, and WebKit. Native selected text may truncate. Human long-text and localization review was verbally confirmed.
- [x] Bidirectional text: Arabic fixture inherits RTL and shifts the decorative arrow to the inline end. Chromium, Firefox, and WebKit computed checks pass; human reading-order review was verbally confirmed.

## Automated and design evidence

`tests/browser/web-select.spec.ts` covers label/hint/error associations, keyboard type-ahead, focus, tab order, narrow reflow, forced colors, and geometry. `storybook-select.spec.ts` covers long content, RTL, and axe; the discovered-story suite scans each state. Axe uses the shared WCAG 2.0/2.1/2.2 A/AA helper without rule exclusions.

## Final validation

`pnpm check` passed on 2026-10-29 with Node 24.21.0: 194 unit tests and 723 browser tests across Chromium, Firefox, WebKit, and Storybook. The first run failed to launch Firefox; the passing run used the shell-level macOS Firefox setup documented on `main`. Workspace validation, token checks, formatting, lint, typecheck, and builds passed.

The Select design was inspected in the Aten Chrome profile on 2026-10-29. The error message is below the field, and the required indicator is a red asterisk. The control uses the shared Phosphor Regular `caret-down` asset; comparison details are recorded in `icons.provenance.json`. Required domain approvals were verbally confirmed as described above.

## Open items

None reported in the verbal confirmation. Automated results do not constitute acceptance.
