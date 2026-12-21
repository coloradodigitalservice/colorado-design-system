# Colorado Design System releases

Both packages share a version. The design system depends on that exact version of the tokens. The `0.x` series is published as GitHub prereleases for development, not as supported software. The `1.x` series starts with the State-approved 1.0.0 release. Support covers the tokens and components marked stable; experimental components may be shipped for evaluation but are outside the supported contract.

On December 21, 2026, the release requester confirmed that Aten and State Design and QA had approved the launch and that the State had authorized publication. Videos remains experimental by explicit release-scope decision: its embedded example still needs a matching transcript outside the player. Its status and open item remain visible in the [evidence](packages/colorado-design-system/src/components/videos/accessibility/videos.evidence.md).

## Verify and install downloads

Choose one [GitHub release](https://github.com/coloradodigitalservice/colorado-design-system/releases). Review `CHANGELOG.md` for breaking changes and accessibility status. The `release-manifest.json` identifies the commit, package versions and USWDS version. Each package also has a CycloneDX software bill of materials (`*.cdx.json`).

Download `SHA256SUMS` and the archives you need into an empty directory. Run `shasum -a 256` on each downloaded archive and compare the entire hash with the entry for that filename in `SHA256SUMS`. If you downloaded **all** listed files, run `shasum -a 256 -c SHA256SUMS` on macOS or `sha256sum --check SHA256SUMS` on Linux. Stop if any hash is missing or different.

**With npm:** Install both verified `.tgz` files together from your application. Replace the example version and directory with your downloads:

```sh
version=1.0.0
npm install "./downloads/colorado-digital-service-colorado-design-tokens-$version.tgz" "./downloads/colorado-digital-service-colorado-design-system-$version.tgz"
```

**Without a package manager:** Extract `colorado-design-system-*.tar.gz`. Serve `tokens/` and `dist/` together, preserving the relative paths to fonts and images. Load `tokens/tokens.css` before `dist/colorado-design-system.css`. For interactive components, import the controllers from `dist/colorado-design-system.mjs` in a browser module. Keep the license notices with redistributed files.

## Prepare a release

1. For changes under either published package, run `pnpm changeset`. Follow [Changesets guidance](.changeset/README.md) for the bump. A supported release requires an approved public component contract, complete accessibility evidence for stable components, stable exports, and State sign-off. For the 1.0.0 launch, make the version change on `release/1.0.0` and open a pull request against `main`. Maintenance outside both packages does not by itself require a bump.
2. Run `pnpm release:version` before final review. It consumes all pending changesets, applying the highest requested bump. Include both matching package versions and both changelog entries in the pull request. If another release lands first, update from `main` and regenerate the version changes.
3. Confirm redistribution rights in the [license index](packages/colorado-design-system/src/assets/licenses/THIRD-PARTY-LICENSES.md). Do not generate or publish artifacts with unresolved rights. Check that the archives include the applicable licenses.
4. Run `pnpm check` and, on a clean committed launch candidate, `pnpm release:check origin/main`. Rehearse packaging without creating a tag: `pnpm release:artifacts v1.0.0 --allow-untagged` after the build. Verify the checksums in `release/`, and check the manifest, notices, and packed dependency on tokens. Do not publish the rehearsal files.
5. Obtain review and wait for [Foundation CI](CONTRIBUTING.md#build-and-continuous-integration) before squash-merging. After merge, verify Foundation and [Pages](.github/workflows/deploy-pages.yml) on the exact `main` commit. Confirm that the deployed site shows the supported release version and documents the Videos exception before tagging the launch.

## Publish and recover

An authorized maintainer approves publication by pushing `v<version>` on that verified commit (`v1.0.0` for this launch). The [release workflow](.github/workflows/release.yml) builds the archives, checks versions and package installation, and verifies checksums before creating the GitHub release. Merging alone does not publish anything. Verify that the GitHub release is not marked as a prerelease and that the manifest matches the tagged commit before publishing to npm.

Publishing to npm is separate. Until handoff, the Senior Developer verifies and publishes the approved GitHub `.tgz` archives, not a local rebuild. Use the `latest` dist-tag for supported releases and `dev` for `0.x`. For 1.0.0, from the directory with the verified downloads:

```sh
npm publish ./colorado-digital-service-colorado-design-tokens-1.0.0.tgz --access public --tag latest
npm view @colorado-digital-service/colorado-design-tokens@latest version
```

Only after the registry reports `1.0.0` for tokens, publish the design system and verify its version and dependency:

```sh
npm publish ./colorado-digital-service-colorado-design-system-1.0.0.tgz --access public --tag latest
npm view @colorado-digital-service/colorado-design-system@latest version dependencies
```

Confirm both packages install together in a fresh consumer project and that the design system depends on exactly `1.0.0` of the tokens.

Never move a tag or replace released files. If a release is faulty, coordinate withdrawal with the release owner and issue a new patch. If generation fails because of a tooling defect, fix it through review and prepare a new version rather than retagging a different commit.
