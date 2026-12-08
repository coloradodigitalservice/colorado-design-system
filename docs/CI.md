# Foundation CI workflow

`.github/workflows/foundation.yml` runs on pull requests, pushes to `main` and
`release/**`, and manual dispatch. Pushes to release branches run all validation
jobs, so a release branch can be validated before its tag is created. The
workflow does not deploy a production site. Superseded runs for the same
PR/ref are cancelled.

## Jobs and selection

`scope` compares the PR base SHA with the checked-out merge commit. The Git diff
is NUL-delimited and uses `--no-renames`, so a moved file selects validation for
both its old and new locations. Unknown paths select every job. Main pushes and
manual runs select all jobs.

| Changed paths                                                                                 | Selected validation          |
| --------------------------------------------------------------------------------------------- | ---------------------------- |
| `docs/**`, root README, AGENTS, LICENSE                                                       | `repository` only            |
| `apps/web/**`, including published Markdown                                                   | `repository` and `web`       |
| `apps/storybook/**`                                                                           | `repository` and `storybook` |
| Contract sample fixtures, packages, tests, config, lockfile, workflow, scripts, unknown paths | All jobs                     |

Every run executes `repository`: frozen dependency installation, workspace
boundaries, formatting, and release readiness. Pushes to `main` and release branches select all
jobs. The selected jobs add these checks:

- `code`: workspace validation, token drift, lint, root TypeScript checking,
  Vitest, and package/static-consumer builds.
- `web`: token drift, lint, the Astro site and dependency builds (including Astro
  validation and generated internal links/anchors), and browser checks. Chromium,
  Firefox, and WebKit run in parallel jobs with one Playwright worker each.
  The Chromium job also builds with the GitHub Pages base path (`/colorado-design-system`).
- `storybook`: token drift, lint, Storybook and dependency builds (including its
  own TypeScript project), and Chromium smoke/axe checks of every built story.

The `web` and `storybook` jobs run on `ubuntu-24.04` in the official Playwright
image matching the repository's pinned `@playwright/test` version. Its image
tag is also pinned by the registry's immutable manifest digest, providing
Chromium, Firefox, WebKit, and their system dependencies without installing
browsers or APT packages during each run. The `scope`, `repository`, `code`,
and `foundation` jobs remain host-based.

`foundation` always runs after the other jobs. It fails if any selected job fails
or is cancelled, including any browser in the web matrix. Configure
**foundation** as the required status check in the repository ruleset.
Conditional jobs can be skipped. Workflow-level path exclusions are avoided
so the required check receives a result on every PR.

## Release readiness and merge protection

The always-run `repository` job rejects unconsumed Markdown changesets (excluding
`.changeset/README.md`). On PRs it also compares the checked-out merge commit
against the event's base SHA. Changes anywhere under either published package
require both packages to advance to the same `0.x.y` version, with a matching
`## <version>` heading in each changelog. Existing release tags cannot be reused.
Deleting or moving a package file also requires a bump. Docs, CI, tests, and
internal apps outside those packages do not require a bump on their own.

Run `pnpm changeset` and `pnpm release:version`, then commit all resulting changes
before merging. Pending changesets block even non-package PRs. Push/manual runs
have no PR base comparison but still check pending changesets and shared versions.
The check validates preparation, not publication: create the release tag only
after merging and verifying the resulting `main` commit.

An administrator must configure the `main` ruleset to require the GitHub Actions
check **foundation** and **require branches to be up to date before merging**.
A failing workflow alone does not block merges without this setting. The existing
aggregate propagates a release-readiness failure from `repository`, including for
docs-only PRs. Keep PR/approval and squash-only protections in place; no emergency
bypass or ruleset changes are made by this workflow.

If another PR advances the package version first, update from `main`, regenerate
the version/changelog changes, and rerun checks. Do not reuse the other PR's
version. Regression tests exercise actual Git snapshots, moves, and synthetic
merge commits to cover this case.

## Reproduce a run locally

Use the pinned toolchain from the repository root:

```sh
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm test:browser:install
pnpm check
```

For the PR release-readiness check, commit your changes first, then run:

```sh
git fetch origin main --tags
pnpm release:check origin/main
```

The script inspects committed `HEAD`, not unstaged or staged edits. Without a base
argument, `pnpm release:check` checks the current snapshot only.

On Linux, install browser system dependencies with
`pnpm exec playwright install --with-deps chromium firefox webkit`. The full gate builds both
sites before browser tests. For a scoped web run:

```sh
pnpm exec turbo run build --filter=@cods-internal/web...
CODS_BROWSER_TARGET=web pnpm test:browser
```

Replace `web` with `storybook` for that app. Targets are validated and select the
named preview server and its project; invalid targets fail immediately. Previews
use Vite's multi-page mode so missing routes return HTTP 404, and browser tests
verify that behavior. Ports 4321/6006 must be free; existing servers are not reused.
Browser checks run against built static files, not development or deployed pages.
Automated axe results supplement the component contract's manual accessibility
requirements.

The Linux `--with-deps` command is for local host setup only; the containerized
Foundation browser jobs must not run browser or system-dependency installation.
Their browser-test steps set `HOME=/root` because GitHub Actions runs container
steps as root but provides a `HOME` directory owned by the image's `pwuser`;
Firefox refuses to launch when those users do not match.

## Inspect failures and artifacts

Open the PR's **Checks** tab or the repository's **Actions → Foundation** run.
Start with the failing job and step. For browser failures, download the
`<project>-browser-results-<sha>` artifact and open a retained trace. The
project is `web`, `web-firefox`, `web-webkit`, or `storybook`:

```sh
pnpm exec playwright show-trace path/to/trace.zip
```

Both apps upload HTML reports and test results for seven days, even on failure.
Reports include axe JSON, console diagnostics, failure screenshots, and traces.
See [browser testing conventions](../tests/README.md) for configuration extension
and visual baseline guidance. Successful Chromium and Storybook jobs upload
`web-preview-<sha>` and `storybook-preview-<sha>` for fourteen days. These
ZIP artifacts contain `apps/web/dist` or `apps/storybook/storybook-static` contents;
extract a preview and serve its root with a local static HTTP server. Each job
uploads to a distinct name. These are downloadable review builds. Hosted previews
require a separately approved and connected static host.

After uploading the root-path web preview, the Chromium job rebuilds with
`PUBLIC_BASE_PATH=/colorado-design-system` and checks generated links and assets.
The web build declares this variable as a Turbo cache input so the root and
Pages builds cannot reuse each other's output. This catches deployment-only
path failures before merge without changing the root-path browser previews.
To reproduce this check locally, run:

```sh
PUBLIC_BASE_PATH=/colorado-design-system pnpm exec turbo run build --filter=@cods-internal/web...
```

To rerun a failed workflow, use **Re-run failed jobs** on its Actions page; new
commits also trigger fresh PR checks. Manual dispatch is available once the
workflow exists on the default branch. Record validation links in the PR/ticket,
not a running acceptance diary in this guide.

## Workflow maintenance

Tag-driven `0.x` releases use a separate workflow, [`release.yml`](../.github/workflows/release.yml), documented in [the release workflow](RELEASE.md). Its action pins follow the same rules below.

The workflow uses GitHub-hosted Ubuntu runners, read-only `contents` permission,
checkout without persisted credentials, and no deployment secrets. All third-party
actions are pinned to complete commit SHAs. Upgrade a pin only after verifying
its upstream release commit and runner/input compatibility; then confirm its
actual upload in a PR run. `upload-artifact` v7.0.1 uses Node 24 and retains ZIP
archive behavior by default, compatible with these hosted runners and directory
uploads ([upstream action](https://github.com/actions/upload-artifact/tree/v7.0.1)).
Keep artifact names unique and retention explicit.

When updating `@playwright/test`, update both browser jobs' official
[Playwright image](https://playwright.dev/docs/docker) to the same version and
matching Ubuntu base tag, then verify and pin the image manifest digest from
Microsoft Container Registry. Keep the readable version tag alongside the
digest, and verify that the digest resolves to the intended Linux runner
architecture. The image is pulled before each browser job's steps begin: pull or
registry errors indicate container setup trouble, while browser launch and test
errors occur in the browser-test step after the image and dependencies are
available. If Firefox reports that its `HOME` directory is owned by a different
user, verify the browser-test steps retain `HOME=/root`. Local Linux runs still install dependencies with
`playwright install --with-deps`; that command does not belong in the container
jobs.

Scope selection is covered by both path unit tests and temporary-Git-repository
regression tests for cross-area renames. When changing path rules, extend those
tests so removing or moving a file cannot silently drop affected validation.
