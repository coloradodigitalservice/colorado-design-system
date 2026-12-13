# Licensing Plan

Tracks CODS-P2-009 / Jira CDS-107. Do not publish packages or release archives containing assets whose redistribution rights are unresolved.

## Decisions and answers

| Item                                     | Status                         | Answer / evidence                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository and published-package license | Confirmed                      | Client approval reported by the project owner on 2026-10-12: MIT for the repository and both published packages.                                                                                                                                                                                                             |
| Copyright holder and exact notice text   | Confirmed                      | Direction received: `Copyright © 2026 State of Colorado`.                                                                                                                                                                                                                                                                    |
| Contributions from Aten                  | Confirmed                      | No separate contributor agreement is required; Aten's contributions are covered under an existing contract.                                                                                                                                                                                                                  |
| Museo Slab redistribution                | Excluded                       | On 2026-11-13 the project owner reported the client's inability to procure redistribution rights and request for consumer instructions, and approved optional consumer-supplied Museo Slab with the existing h1 fallback. No font binary or loading rule is shipped.                                                         |
| Third-party notice requirements          | Recorded                       | Open Sans and Source Code Pro OFL texts, the pinned USWDS license map and Apache text, and Phosphor's MIT notice are included in package output. Museo Slab is excluded.                                                                                                                                                     |
| Logo ownership and redistribution        | Confirmed for supplied artwork | The project lead reported the State logo approver's email confirmation that the supplied Colorado Design System logo may be redistributed in the public documentation site, package, and release archives; see the [Logos guidance](../apps/web/src/content/docs/logos.md). This does not grant a general trademark license. |

### USWDS font research

- The [USWDS 3.14.0 license](https://github.com/uswds/uswds/blob/v3.14.0/LICENSE.md) makes the distinction explicit: the rest of the project is CC0, while bundled Source Sans Pro, Merriweather, and Public Sans font files are under SIL OFL 1.1 and Roboto Mono font files are under Apache 2.0.
- The CoDS package copies non-icon USWDS image assets. USWDS icons, including Material Icons, are excluded and replaced with Phosphor Regular icons under MIT; the complete Phosphor notice ships in `dist/icons/LICENSE` and the sprite. The pinned USWDS license and full Apache text are retained in `dist/licenses/`; no USWDS font files are copied into the current CoDS package.
- USWDS therefore has explicit licenses for its font distribution; the fonts are not all covered by the project's general public-domain/CC0 status. Its file-specific license mapping is included with the USWDS assets CoDS redistributes.

### Open Sans and Source Code Pro research

- The project owner confirms Open Sans was downloaded from Google Fonts. Its [current Google Fonts license](https://github.com/google/fonts/blob/main/ofl/opensans/OFL.txt) is SIL OFL 1.1, copyright 2020 The Open Sans Project Authors; the exact license text is stored at [`OFL.txt`](../packages/colorado-design-system/src/assets/fonts/open-sans/OFL.txt). This supersedes the older Apache 2.0 statement in the ADR and task draft.
- Adobe's [Source Code Pro license](https://github.com/adobe-fonts/source-code-pro/blob/release/LICENSE.md) is SIL OFL 1.1, with copyright and reserved-name notices. Its complete license is stored at [the font asset](../packages/colorado-design-system/src/assets/fonts/source-code-pro/LICENSE.md); the existing asset-copy plugin recursively includes it in `dist/fonts/source-code-pro/`.
- USWDS 3.14.0 does not use Open Sans or Source Code Pro. It documents OFL for Source Sans Pro, Merriweather, and Public Sans, and Apache 2.0 for Roboto Mono (and Google Material Icons). Its approach is to document exceptions by asset, not to apply one font license to the whole project.

### Museo Slab decision and research

The client-directed approach is **no Museo Slab redistribution by CoDS**. The project owner approved optional consumer acquisition/self-hosting on 2026-11-13. `MuseoSlab-500.woff2` and its generated `@font-face` rule are removed. In response to client feedback, CoDS bundles Roboto Slab Medium (500) as the first fallback before the system fonts. The [third-party notices](../packages/colorado-design-system/src/assets/licenses/THIRD-PARTY-LICENSES.md) record the font source and Apache 2.0 license. Family tokens retain the brand font name.

On 2026-12-09, the project owner confirmed webfont authorization for the documentation site's use of the hosted Museo Slab 500 normal and italic files. The site loads those files from `designsystem.colorado.gov`; the design-system package still ships neither the font files nor a loading rule.

The [Typography guide](../apps/web/src/content/docs/typography.md) directs consumers to the [foundry's Museo Slab page](https://www.exljbris.com/museoslab.html) and its authorized reseller links, to obtain their own weight-500 normal webfont with suitable domain/web-embedding rights, retain the acquisition record, and self-host outside CoDS. No download is performed by CoDS. The guide distinguishes web use from desktop use and package redistribution; it does not promise that a zero-price download grants any particular rights.

- The [exljbris EULA](https://exljbris.com/eula.html) says its free-font license applies to fonts downloaded directly from exljbris and prohibits distributing those font files without permission. Its standard-license excerpt also restricts embedding fonts in software products without a different license.
- For qualifying free fonts downloaded directly from exljbris, the EULA allows Font-Face embedding with a link to `www.exljbris.nl` on the page and/or this CSS comment near the `@font-face` declaration: `/* A font by Jos Buivenga (exljbris) -> www.exljbris.com */`. This attribution condition does not grant permission to redistribute the font file in a package.
- The previously considered third-party download listing did not establish redistribution permission. Consumer guidance now starts at the foundry, not that listing.
- Removing the tracked binary does not erase it from prior Git history or previously generated artifacts. Rebuild local outputs before packaging; do not redistribute historical artifacts containing it. Any cleanup of already-published releases requires a separately approved follow-up.

## License file organization

- Keep the root `LICENSE` as the extensionless, plain-text MIT license for CoDS; it does not need a `.md` extension and should not imply third-party fonts share MIT terms.
- Keep each font's copyright, reserved-name notice, and applicable license text beside its source asset. Keep USWDS's license mapping and Apache text under `src/assets/licenses/`; the asset-copy step carries those files into `dist/licenses/`, and the release builder archives all of `dist`. The `THIRD-PARTY-LICENSES.md` index maps assets to those texts. Do not treat a reference link or the root MIT `LICENSE` as a substitute for required license text.

## Follow-through

- The confirmed `license: MIT` metadata is set in both published package manifests.
- Update `LICENSE`, package metadata, README, and decision records if the client directs a copyright-holder or license change.
- Link the client decision from ADR-002 and ADR-003, and remove resolved licensing questions from those records.
- Rehearse packaging; inspect both package tarballs and the static archive layout for metadata, `LICENSE`, notices, and approved assets. The release builder requires a clean committed source; final manifest/checksum rehearsal waits for approval to commit. Do not bypass that gate.
- Keep staged artifacts free of assets with unresolved redistribution rights. Do not publicly publish until required rights are confirmed.

## Acceptance checklist

- [x] Client approval of MIT for the repository and both published packages recorded here.
- [x] Copyright holder and exact notice text confirmed and recorded.
- [x] Aten's contribution terms confirmed: covered under an existing contract; no separate agreement is required.
- [x] Source Code Pro's Adobe copyright/reserved-name notice and SIL OFL 1.1 text recorded beside the font.
- [x] Open Sans's Google Fonts source and SIL OFL 1.1 notice recorded beside the font.
- [x] Package dry-run confirms the Source Code Pro license file is present; the release builder copies all of `dist` into the release archive.
- [x] Package dry-run confirms Open Sans's OFL file is included; the release builder archives all of `dist`.
- [x] Package dry-run confirms the pinned USWDS license map and full Apache 2.0 text are retained; USWDS icons are excluded in favor of Phosphor.
- [x] Both package dry-runs include the package-root MIT `LICENSE` file.
- [x] Museo Slab is removed under the approved optional-consumer-font/existing-fallback decision; acquisition and setup instructions are provided.
- [x] Rebuilt package tarballs include the required notices and approved logo artwork and exclude Museo Slab.
- [x] Both published package manifests declare MIT.
- [x] The supplied State logo's redistribution approval and trademark notice are recorded; additional State marks require their own approval.
- [x] ADR-002 and ADR-003 link to the decision and contain no resolved open licensing questions.
- [ ] Final release rehearsal verifies manifests and archive contents against the confirmed decisions after commit approval.

## Validation on 2026-11-13 (before the logo merge)

- `main` was merged into CODS-P2-009 with `--no-commit`; package-version and packaged-asset-test conflicts were resolved while retaining current icon handling and licensing notices. That merge was subsequently committed.
- Both packages were prepared at `0.2.24` using Changesets. This draft version was later superseded when `main` released `0.2.24` for the Logos foundation.
- Workspace checks, formatting, lint, typecheck, token drift checks, the complete workspace build, fixture-output checks, and static-consumer checks passed.
- All 13 packaged-asset integration tests passed. All 16 selected browser tests passed across Chromium, Firefox, WebKit, and Storybook, including the new guide's smoke/axe checks, bundled-font loading, absence of an automatic Museo Slab request, and optional consumer-font loading using an OFL font as a test probe.
- Interactive Firefox inspection at 320px verified the existing h1 family/weight, no Museo Slab face or request, no horizontal page overflow, and no console errors.
- Both `pnpm pack --dry-run --json` inventories and actual local tarballs were inspected: MIT metadata and package-root license texts match, core depends on tokens `0.2.24`, all font/USWDS/Phosphor notices are present, and no Museo Slab binary or loading rule is included. The optional family name remains in CSS and tokens. The USWDS generic `logo-img.png` placeholder is not State logo artwork.
- At the time of those checks, no commit, push, tag, publication, Jira update, or other outbound message was made. Full release-manifest/checksum/archive rehearsal remains pending a clean committed source; the release gate was not bypassed.

## Validation on 2026-11-16

- Merged the Logos foundation from `main` without committing, retained its `0.2.24` changelog entries, and regenerated the licensing release as `0.2.25` for both packages.
- Workspace checks, formatting, lint, typecheck, token drift checks, the complete workspace build, fixture-output checks, and static-consumer checks passed. All 41 selected packaged-asset and release-readiness tests passed.
- All 28 selected browser tests passed across Chromium, Firefox, WebKit, and Storybook, covering the supplied logo and notice, Museo Slab fallback and optional consumer font, and the Logos and Typography pages.
- Actual local package tarballs contain the MIT license metadata, bundled font and third-party notices, and the unmodified approved logo and its trademark notice. The design-system package depends on tokens `0.2.25`; no Museo Slab binary or loading rule is included.
- Final release-manifest/checksum/archive rehearsal remains pending a clean committed source.
