---
name: cods-dependabot-vetting
description: Vet a Dependabot pull request without modifying its code or taking GitHub review actions. Use when asked to assess, test, or review a dependency or GitHub Actions update for compatibility with CoDS.
argument-hint: '<PR URL or branch>'
---

# CoDS Dependabot vetting

Review the proposed update, not just unchanged `main`. This skill reports
evidence and recommendations; the user decides whether to approve and merge.
Do not edit source, tests, lockfiles, workflows, or the PR; commit, push,
approve, comment, close, or merge; or change repository settings. Recommend
follow-up changes rather than implementing them during vetting.

## Identify the update

1. Accept a PR URL, number, or branch. If none is provided, inspect the current
   branch and try to identify its PR with `gh pr view`. If identification is
   ambiguous or fails, ask the user for a PR link or branch. Resolve a supplied
   branch to its PR; ask for the PR link if it cannot be resolved.
2. Read the PR metadata, diff, and checks using `gh pr view`, `gh pr diff`, and
   `gh pr checks`. Record its repository, base, head branch and SHA, changed
   versions, and check links. Confirm it is the intended open Dependabot PR.
   If it is closed, is not a Dependabot update, or cannot be verified, report
   the limitation rather than assuming it is ready.
3. Check `git status --short --branch` and `git rev-parse HEAD`. The checked-out
   branch and commit must match the PR head, and tracked and untracked work must
   not interfere with the review. If the branch or SHA differs, ask the user
   to check out or update the PR branch safely; do not silently switch branches
   or overwrite work. If the worktree is dirty, stop and ask how to proceed;
   never reset or clean the user's work.

Load this skill before switching away from a branch that contains it if the PR
branch does not yet include it. Once loaded, retain these instructions while
reviewing the PR checkout.

## Assess and test

1. Read the diff and relevant upstream release notes, migration guidance, and
   security advisories. Identify direct or transitive consumers using the
   manifests and lockfile, and trace affected features and runtime/tooling
   boundaries. Check grouped updates individually. For GitHub Actions, also
   verify the upstream release commit, runner and input compatibility, and
   workflow permissions against [Foundation CI](../../../.github/workflows/foundation.yml).
2. Inspect the selected CI jobs and their results, not just the aggregate.
   Explain which checks ran or were skipped, their tested revision, and any
   gaps. A lockfile change selects all Foundation jobs; see
   [CI guidance](../../../CONTRIBUTING.md#build-and-continuous-integration). A green check is evidence, not proof
   that all behavior works. If the PR head or base changes after checks, verify
   fresh results against the new revision before drawing a conclusion.
3. Select local tests for the actual dependency and its consumers, including
   relevant runtime or development-server behavior not covered by static
   browser checks. Use the pinned Node and pnpm versions and existing commands
   from [AGENTS.md](../../../AGENTS.md) and [the test guide](../../../tests/README.md).
   Confirm the installed dependency versions match the PR lockfile; stale
   `node_modules` does not test the update. If dependencies are missing or
   mismatched, use `pnpm install --frozen-lockfile` to synchronize them without
   changing the lockfile. Report installation or environment failures; do not
   claim tests ran against the update when that cannot be established.
4. Run relevant existing tests and targeted smoke checks on the PR checkout.
   Use local previews and the repository's browser-testing workflow for UI
   checks. Do not add regression tests or update snapshots while vetting.
   Builds, installs, and tests may write ignored outputs or caches: preserve
   existing user data and do not remove or overwrite it casually. Stop any
   temporary servers started for the review. Check worktree status afterward
   and report unexpected changes without discarding them.
5. If a check fails, investigate logs, reproduction, upstream changes, and
   existing CI evidence. Compare with the PR base only if needed to distinguish
   a pre-existing or environment issue; preserve the user's checkout and ask
   before any branch switch. Do not label an unexplained failure unrelated.
   If the current environment cannot run an important check, report it as
   unverified rather than treating it as passing.

## Report to the user

- Give a verdict: **ready for human review**, **not ready**, or **inconclusive**.
  Ready means selected CI and relevant local checks passed and no material
  unexplained risks remain; it is not a guarantee of no regressions or a GitHub
  approval. Pending, missing, or stale essential checks make the verdict
  inconclusive, not ready.
- Identify the PR, head SHA and base, dependencies and affected consumers; link
  the CI results and relevant upstream evidence.
- List local checks and results, including versions tested, skipped checks,
  environment limitations, and remaining risks.
- For failures, provide evidence, likely cause and confidence, and a practical
  recommendation: defer or decline the update, request a Dependabot rebase or
  newer release, or propose a separate fix and its verification. Leave all PR
  actions and implementation decisions to the user.
- Recheck the PR head, base and checks before the final verdict. If they changed
  during review, identify stale evidence and retest or report inconclusive.
