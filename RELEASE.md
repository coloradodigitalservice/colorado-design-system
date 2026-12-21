# Colorado Design System releases

Both packages share a version. The design system depends on that exact version of the tokens. The `0.x` series is published as GitHub prereleases for development, not as supported software. A supported `1.0.x` release requires an approved public component contract, completed accessibility evidence, stable exports, and State sign-off.

## Verify and install downloads

Choose one [GitHub release](https://github.com/coloradodigitalservice/colorado-design-system/releases). Review `CHANGELOG.md` for breaking changes and accessibility status. The `release-manifest.json` identifies the commit, package versions and USWDS version. Each package also has a CycloneDX software bill of materials (`*.cdx.json`).

Download `SHA256SUMS` and the archives you need into an empty directory. Run `shasum -a 256` on each downloaded archive and compare the entire hash with the entry for that filename in `SHA256SUMS`. If you downloaded **all** listed files, run `shasum -a 256 -c SHA256SUMS` on macOS or `sha256sum --check SHA256SUMS` on Linux. Stop if any hash is missing or different.

**With npm:** Install both verified `.tgz` files together from your application. Replace the example version and directory with your downloads:

```sh
version=0.3.36
npm install "./downloads/colorado-digital-service-colorado-design-tokens-$version.tgz" "./downloads/colorado-digital-service-colorado-design-system-$version.tgz"
```

**Without a package manager:** Extract `colorado-design-system-*.tar.gz`. Serve `tokens/` and `dist/` together, preserving the relative paths to fonts and images. Load `tokens/tokens.css` before `dist/colorado-design-system.css`. For interactive components, import the controllers from `dist/colorado-design-system.mjs` in a browser module. Keep the license notices with redistributed files.

## Prepare a development release

1. For changes under either published package, run `pnpm changeset` on the task branch. Choose `patch` for a task or `minor` to close a phase. Start breaking-change summaries with `BREAKING:`. Maintenance outside both packages does not by itself require a bump.
2. Run `pnpm release:version` before final review. It consumes all pending changesets, applying the highest requested bump. Include both matching package versions and both changelog entries in the pull request. If another release lands first, update from `main` and regenerate the version changes.
3. Confirm redistribution rights in the [license index](packages/colorado-design-system/src/assets/licenses/THIRD-PARTY-LICENSES.md). Do not generate or publish artifacts with unresolved rights. Check that the archives include the applicable licenses.
4. Obtain review and wait for [Foundation CI](CONTRIBUTING.md#build-and-continuous-integration) before squash-merging. After merge, verify Foundation and [Pages](.github/workflows/deploy-pages.yml) on the exact `main` commit.

## Publish and recover

An authorized maintainer approves publication by pushing `v<version>` on that verified commit. The [release workflow](.github/workflows/release.yml) builds the archives, checks versions and package installation, and verifies checksums before creating the GitHub release. Merging alone does not publish anything.

Publishing to npm is separate. Until handoff, the Senior Developer verifies the approved GitHub archives and publishes tokens first, then the design system after confirming the exact token version is available. Use the `dev` dist-tag, not `latest`, for `0.x`. Verify both published versions and the dependency between them.

Never move a tag or replace released files. If a release is faulty, coordinate withdrawal with the release owner and issue a new patch. If generation fails because of a tooling defect, fix it through review and prepare a new version rather than retagging a different commit.
