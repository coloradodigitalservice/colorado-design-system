# How to Contribute

Thank you for contributing to the Colorado Design System. We welcome bug reports, design feedback, documentation improvements, and code. Read the [Code of Conduct](./CODE_OF_CONDUCT.md) before participating. For general questions, email [designsystem@state.co.us](mailto:designsystem@state.co.us).

## Getting Started

This project is maintained by the [Colorado Digital Service](https://oit.colorado.gov/about-us/programs-initiatives/colorado-digital-service) in collaboration with other stakeholders.

See [Governance](./GOVERNANCE.md) for project roles, decision-making, and review standards. For using CoDS in another project rather than developing it here, start with the [README](./README.md).

### Local development

1. Install the Node version in [`.nvmrc`](./.nvmrc), then run `nvm use`.
2. Run `corepack enable` to use the pnpm version pinned in [`package.json`](./package.json).
3. Install [Betterleaks](https://github.com/betterleaks/betterleaks) (for example, `brew install betterleaks`) for the pre-commit secret scan.
4. From the repository root, run `pnpm install --frozen-lockfile`, then `pnpm test:browser:install` to install the test browsers. See [browser setup](./tests/README.md#browser-setup-and-execution) for Linux dependencies.
5. Run `pnpm check` with ports 4321 and 6006 free.

The Husky pre-commit hook runs Betterleaks on staged changes and then runs lint-staged. Don't bypass the hook. If Betterleaks flags a false positive, use a `betterleaks:allow` comment on the affected line.

| Command              | Purpose                                                       |
| -------------------- | ------------------------------------------------------------- |
| `pnpm dev`           | Run the reference site and Storybook with dependency rebuilds |
| `pnpm dev:web`       | Run only the reference site at <http://127.0.0.1:4321/>       |
| `pnpm dev:storybook` | Run only Storybook at <http://127.0.0.1:6006/>                |
| `pnpm tokens:build`  | Regenerate committed token output after editing token sources |
| `pnpm check`         | Run the full repository gate, including browser tests         |

Use one root dev command per checkout. These commands build dependencies before starting the apps and watch tokens, component styles and controllers, fixtures, and metadata. Direct app dev scripts skip dependency builds and watches.

### Build and continuous integration

`pnpm build` checks token drift and runs Turborepo in dependency order. Style Dictionary builds the [token package](./packages/colorado-design-tokens/) from DTCG sources. Regenerate and review its tracked output rather than editing it by hand. Vite builds the [design system](./packages/colorado-design-system/) before the apps and static example consume it.

Run `pnpm format:check` for Markdown edits. For code changes, use `pnpm lint`, `pnpm typecheck`, and `pnpm test` for targeted feedback. Run `pnpm check` before review; it includes the builds and [browser tests](./tests/README.md).

[Foundation CI](./.github/workflows/foundation.yml) always checks workspace boundaries, formatting, and release readiness. [Changed paths](./scripts/ci-scope.mjs) select additional code, reference site, and Storybook jobs. The site runs in Chromium, Firefox, and WebKit; Storybook runs in Chromium. Check the combined `foundation` result, not just an individual job.

Changes under either published package require [release preparation](./RELEASE.md#prepare-a-development-release) on the same pull request, even for package documentation. Pending changesets block all pull requests.

### Component checklist

Use [Site Alert](./packages/colorado-design-system/src/components/site-alert/) as a static example and [Accordion](./packages/colorado-design-system/src/components/accordion/) as an interactive example.

- Keep the semantic HTML fixture, Sass, metadata, and any controller and tests together under `src/components/<name>/` in the design-system package. Put shared behavior in `shared/` rather than importing another component.
- Keep fixture IDs unique and match every supported metadata state to an example. Reuse those fixtures in Storybook, the public reference site, and tests. Document the experience without JavaScript and any exceptions.
- Use the `cods.components` cascade layer and `cods-` names for public classes, `--cods-` custom properties, and `data-cods-` hooks. Retain required `usa-` selectors for USWDS wrappers.
- For interactive components, initialize each connected root independently. Test repeated initialization and teardown, restoration of the original markup, and documented `cods-<component>:<event>` events. Wrap the individual USWDS behavior where applicable, not the global bundle.
- For experimental and stable components, record keyboard, focus, accessible naming, screen-reader, 400% zoom/reflow, reduced-motion, forced-colors, and localization results in `accessibility/<name>.evidence.md`. Keep outstanding human checks visible; do not mark a component stable until reviewers complete them.

### Workflow and Branching

We follow the [GitHub Flow Workflow](https://guides.github.com/introduction/flow/):

1. Fork the project

2. Check out the `main` branch

3. Create a feature branch

4. Write code and tests for your change

5. From your forked branch, make a pull request against `main`

6. Work with repo maintainers to get your pull request reviewed and merged

7. (Optional) Delete your feature branch

### Writing Pull Requests

Pull requests are welcome. If you see something that can be improved we appreciate your help in making it better.

We encourage the use of [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) when working on the codebase. Messages should focus on the why of the change instead of what was changed.

Some important notes regarding the summary line:

- Describe what was done; not the result

- Use the active voice

- Use the present tense

- Capitalize properly

- Do not end in a period — this is a title/subject

- Prefix the subject with its scope.

In the pull request, explain the user-facing problem, the change, and how you verified it. Flag changes to published markup, styles, tokens, or controller APIs. For component changes, include any required updates to usage guidance and accessibility evidence.

## Documentation

Edit [public guidance](./apps/web/src/content/docs/) for instructions that appear on the reference site. Follow the [site authoring guide](./apps/web/README.md) and preview with `pnpm dev:web`. Use [Storybook](./apps/storybook/README.md) to demonstrate component states for development and testing.

## Policies

### Security and Responsible Disclosure Policy

For information about our Security, Vulnerability, and Responsible Disclosure Policies, see [SECURITY.md](./SECURITY.md).

## License

CoDS is licensed under the [MIT License](./LICENSE). Third-party assets may have separate terms; check the [third-party license index](./packages/colorado-design-system/src/assets/licenses/THIRD-PARTY-LICENSES.md). Flag any licensing incompatibility in your pull request.
