# Governance

## Purpose and scope

The Colorado Design System (CoDS) helps State of Colorado teams build accessible, consistent digital services. The project maintains shared foundations, design tokens, semantic HTML, styles, optional JavaScript controllers, and public usage guidance. CoDS builds on USWDS but is governed by the State of Colorado.

This guide follows the structure of [USWDS governance](https://github.com/uswds/uswds/blob/develop/GOVERNANCE.md). It summarizes CoDS practices for public contributors. It does not approve draft operating policies or change release authority, GitHub permissions, or review requirements.

## Community and roles

- **Contributors** report problems, share examples from their services, propose improvements, and submit changes. You do not need repository write access to participate.
- **Maintainers** triage contributions, review changes, and coordinate work across design, engineering, content, and accessibility. [CODEOWNERS](.github/CODEOWNERS) identifies repository review routing; it does not grant permissions or confer policy approval.
- **State product owners** are accountable for project priorities, approved scope, release outcomes, and acceptance gates. Preparing work or reviewing a pull request does not transfer State approval authority to a maintainer or delivery partner.

Participation follows the [Code of Conduct](CODE_OF_CONDUCT.md). Share the user need behind a proposal, make room for different experiences, and explain tradeoffs so others can participate. The [contributor guide](CONTRIBUTING.md) explains the pull-request process.

## Development and review standards

- Start with user needs. Prefer semantic HTML, native browser behavior, and established USWDS patterns when they fit. Keep Colorado-specific adaptations in CoDS.
- Review changes through pull requests against `main`. Explain the problem and expected outcome in plain language, provide verification, and call out changes to public markup, styling, tokens, or controller APIs.
- Follow the [component checklist](CONTRIBUTING.md#component-checklist). Human reviewers verify screen-reader behavior and sign off before a component is marked stable. Passing CI does not substitute for domain review or State acceptance.

### USWDS upgrades

CoDS pins an exact USWDS version in the [package manifest](packages/colorado-design-system/package.json). The proposed review cycle is quarterly, with expedited review for critical security or accessibility fixes. This schedule is a draft, not a service commitment.

Compare upstream release notes with the current pin. Identify changes to Sass, classes, markup and behavior, including components where CoDS deliberately differs from USWDS. Test the proposed pin on a branch, update affected metadata, run `pnpm check`, and compare the affected components visually and with assistive technology. Document regressions and migration steps. Bring the evidence to State technical and accessibility reviewers for an approve, defer or reject decision. Record architectural changes before adoption and identify the new pin in release notes.

## Decision-making and releases

GitHub issues and pull requests are the public entry points for proposing and discussing changes. Describe the affected users, why the change is needed, and the evidence or alternatives available. Community feedback informs priorities; it does not itself approve a scope change. Maintainers bring decisions about scope, access, or release readiness to the accountable State role.

Under the proposed division of responsibilities, State technology owners review architecture and packages, design owners review tokens and visual language, and content owners review public guidance. Involve accessibility reviewers throughout. Route operational risks to security or release owners as appropriate.

If a decision stalls or ownership is unclear, describe the blocker, options and consequences to the delivery lead and State product owners. Record the decision, date, rationale, evidence, approver, status and follow-up owner. Record any delegation and its duration explicitly. For changes to accepted architecture, document the revised decision before implementation.

The `0.x` line is for development releases. A supported `1.0.x` release requires an approved public component contract, completed accessibility evidence, stable exports, and explicit State sign-off. See the [release workflow](RELEASE.md) for release mechanics.

## Public feedback and security

Use [GitHub Issues](https://github.com/coloradodigitalservice/colorado-design-system/issues) to follow proposals or share feedback. For bugs, include the CoDS version, environment, steps to reproduce, and expected and actual results. For feature requests, explain who needs the change and why existing patterns fall short. An open issue is not a delivery commitment. [Releases](https://github.com/coloradodigitalservice/colorado-design-system/releases) document shipped changes.

For general questions, see the contact options in [Contributing](CONTRIBUTING.md). Use the private channels in [Security](SECURITY.md) for vulnerabilities; do not report them in public issues.
