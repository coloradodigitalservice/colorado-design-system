# Changesets

Add one changeset per user-visible change with `pnpm changeset`. See the [release guide](../RELEASE.md) for the full workflow.

- Both `@colorado-digital-service` packages share one version (`fixed` group), so select either; the version moves together.
- For supported releases, choose `patch` for compatible fixes and `minor` for backward-compatible additions. A `major` bump for an incompatible change to the supported contract requires separate State approval. The first supported release, `1.0.0`, was a separate readiness-gated decision. Start breaking-change summaries with `BREAKING:`; the release script lists those under "Known breaking changes".
- Internal `@cods-internal/*` workspaces are ignored.
