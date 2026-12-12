# Release workflow

This is the repeatable process for producing a release of the CoDS packages. Versions below `1.0.0` (the `0.x` series) are **development** releases: they are published as GitHub prereleases and the changelog states they are not supported. A `1.0.x` release is a supported release and is gated on the readiness criteria in the [release policy](memos/ADR_Acceptance_Memo_2026-09-14.md#release-policy); the tooling does not decide that readiness, and `pnpm check:workspace` allows only `0.x.y` package versions until that gate is deliberately opened.

## Version numbering

Do not generate or publish release artifacts while [`THIRD-PARTY-LICENSES.md`](../packages/colorado-design-system/src/assets/licenses/THIRD-PARTY-LICENSES.md) lists unresolved redistribution rights. Verify both package tarballs and the non-npm archive include the root `LICENSE` and all applicable third-party license files.

| Bump  | When                                                               | Example |
| ----- | ------------------------------------------------------------------ | ------- |
| Minor | A delivery phase is complete (`0.<phase>.0`).                      | `0.1.0` |
| Patch | A task-level release between phase milestones.                     | `0.1.1` |
| Major | The approved supported release, after the readiness gate. Not yet. | `1.0.0` |

Changesets accumulate: every pending changeset is consumed by one `pnpm release:version` run, and the highest bump among them wins. Ship a patch release per task by running the version-and-tag cycle before more changesets are merged. npm trusted publishing and long-term support are out of scope.

## What a release contains

Pushing a tag such as `v0.0.1` (or `v1.0.0`) triggers [`release.yml`](../.github/workflows/release.yml), which generates everything below from the tagged commit. Nothing is written by hand.

| File                                                    | Purpose                                                                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `colorado-digital-service-colorado-design-tokens-*.tgz` | npm package archive for the tokens package                                                                 |
| `colorado-digital-service-colorado-design-system-*.tgz` | npm package archive for the design system, depending on the exact tokens version                           |
| `colorado-design-system-*.tar.gz`                       | Archive for non-npm consumers: `dist/`, token outputs, `LICENSE`, `CHANGELOG.md`, `VERSION`                |
| `*.cdx.json` (one per package)                          | CycloneDX software bill of materials: production dependencies from the lockfile, including bundled USWDS   |
| `CHANGELOG.md`                                          | Non-stable notice, known breaking changes, other changes, commits, accessibility status, USWDS attribution |
| `release-manifest.json`                                 | Version, tag, commit, toolchain, USWDS pin, package files, hashes, docs version, a11y status               |
| `SHA256SUMS`                                            | `sha256sum` checksums for every other file, including the manifest                                         |

Release notes and assets are published as a GitHub **prerelease**. The workflow does not publish to npm; see [npm publication](#npm-publication).

## Cutting a release

1. **Record intent.** Run `pnpm changeset`, choose `patch` for a task release or `minor` to close a phase, and describe the change. Start the summary with `BREAKING:` for a breaking change; those are listed under "Known breaking changes". The two `@colorado-digital-service` packages are a Changesets `fixed` group, so they always share one version. Internal `@cods-internal/*` workspaces are ignored.
2. **Version before merge.** On the same task PR branch, run `pnpm release:version`. It consumes the changesets, bumps both packages, and writes each package's `CHANGELOG.md`. Commit all resulting changes before final approval. No separate release PR is required.
3. **Validate and merge.** Wait for [Foundation](CI.md#release-readiness-and-merge-protection) to pass, obtain approval, and squash-merge the PR. Its release-readiness gate rejects pending changesets and published-package changes without an advancing shared version and changelog entries. Non-package maintenance can merge without a version bump. If another PR advances the version first, update from `main` and regenerate your release preparation.
4. **Tag after merge.** Wait for Foundation and Pages to succeed on the resulting `main` commit. An authorized maintainer creates `v<version>` on that exact commit and pushes it. Confirm tag-creation permission before attempting a release. Pushing the tag is the publication approval; this PR gate does not create tags or publish releases automatically.
5. **Generate and publish.** The `build` job runs the repository gate and generates the artifacts without any secret. The `publish` job then verifies `SHA256SUMS` and creates the GitHub release (a prerelease for any `0.x` version).

The release tooling also accepts an exact `release/<version>` branch tip for
isolated releases, but that is not the normal task-PR sequence. Squash merges do
not preserve a release-branch tag's ancestry even when the merged file contents
are identical. Tagging the verified merged `main` commit avoids that problem.
Do not move published tags to compensate: release manifests and archives identify
the original tagged commit.

If artifact generation fails before publication, rerunning the job still uses
the release tooling from the same tagged commit. Merge a tooling fix through the
normal PR workflow and prepare the next patch version and tag; do not move the
failed tag to pick up the fix.

## Gates enforced by the workflow

`scripts/release.mjs` fails the release if any of these do not hold:

- The tag matches `vMAJOR.MINOR.PATCH` (above `0.0.0`), and its commit is on `main` or exactly the tip of `release/<version>`.
- Both package versions, the packed dependency range between them, and the version shown in the documentation footer (`data-cods-release`) all equal the tag version.
- The working tree is clean after the build, so artifacts match the tagged commit.
- A `## <version>` entry exists in a package changelog (that is, `pnpm release:version` ran).
- A clean `npm install` of both tarballs resolves the tag version and exposes `dist/`, token outputs, and an ESM entry that imports in a jsdom environment; the archive extracts with its CSS. The bundle targets browsers: USWDS behaviors can probe `window` and `document` during import, so this smoke check does not require DOM-free Node/SSR support. Browser interaction checks remain in Foundation.
- Each package has a CycloneDX SBOM whose root matches the package and tag version, and the design-system SBOM lists `uswds`. SBOMs cover npm dependencies only; bundled font files are not in them.

The `build` job also runs workspace, format, token drift, lint, typecheck, unit test, and build checks. Browser and axe checks run in the [Foundation workflow](CI.md); confirm it passed on the tagged commit before tagging.

## Credentials

The workflow uses only the repository `GITHUB_TOKEN`. The `build` job has `contents: read` and runs on tag pushes only, so pull requests cannot start it or reach `contents: write`. Only the `publish` job has write access. There is no approval gate between the jobs: the Senior Developer, who pushes the tag, is the sole approver for now, and anyone without write access to the repository cannot trigger a release. Two optional controls need repository admin access and are not configured:

- A tag ruleset limiting creation of `v*` tags to named maintainers, plus branch protection for `main`.
- A GitHub environment with required reviewers on the `publish` job (`environment:`), for a second approver once the client team takes over.

No npm token, signing key, or other secret is used by the workflow. Introducing one requires an environment secret held by the project owners and a documented ownership decision before this workflow changes.

## npm publication

The project's Senior Developer publishes to the public `@colorado-digital-service` scope by hand until the client team takes over. Use an npm account with permission to publish to that scope and complete npm's authentication prompts locally. If npm requires an authenticator OTP, provide it only to the local npm CLI; never put it in chat, source control, or CI. No npm credential is stored in CI. Ownership of publishing moves to the client team by a recorded handoff.

Download the approved GitHub release assets into a separate directory and verify `SHA256SUMS`. Check both tarball manifests for the expected name and version and confirm neither is private. The design-system tarball must depend on the exact tokens version being published. Publish tokens first and verify that version is visible before publishing the design system. Use the `dev` dist-tag for development releases, not `latest`:

```sh
version=0.3.16 # Replace with the approved release version.
npm whoami --registry=https://registry.npmjs.org
npm publish "./colorado-digital-service-colorado-design-tokens-$version.tgz" --access public --tag dev --registry=https://registry.npmjs.org
npm view "@colorado-digital-service/colorado-design-tokens@$version" version --registry=https://registry.npmjs.org
npm publish "./colorado-digital-service-colorado-design-system-$version.tgz" --access public --tag dev --registry=https://registry.npmjs.org
npm view "@colorado-digital-service/colorado-design-system@$version" version dependencies --registry=https://registry.npmjs.org
```

To try a development release, install `@colorado-digital-service/colorado-design-system@dev` or pin an exact version.

## Verify a release

```sh
sha256sum --check SHA256SUMS     # shasum -a 256 -c SHA256SUMS on macOS
tar -xOf colorado-digital-service-colorado-design-system-0.0.1.tgz package/package.json
npm install ./colorado-digital-service-colorado-design-tokens-0.0.1.tgz ./colorado-digital-service-colorado-design-system-0.0.1.tgz
```

The tarballs depend on each other at the exact release version, so install both together.

## Rehearse locally

Use a scratch clone, not your working checkout. Commit the version bump, create a local tag, run the build, then generate the artifacts:

```sh
pnpm release:version && git commit -am "Version packages" && git tag v0.0.1
pnpm build
pnpm release:artifacts v0.0.1        # writes ./release (ignored by Git)
```

`--allow-untagged` skips the tag-exists check for a dry run before tagging; `--out <dir>` changes the output directory. The script deletes that directory first, so it refuses a missing value, the repository root or any parent, anything inside `.git`, and any non-empty directory that is not a previous release output. Archive bytes include file timestamps, so rebuilding yields different hashes; the published `SHA256SUMS` is the reference for a given release.

## Rollback

A bad release is withdrawn by deleting the GitHub release and tag and issuing the next patch version. Do not rewrite or re-upload a released artifact. The [rollback runbook](governance/release-rollback-runbook.md) covers production documentation and Storybook hosting.
