# Pull Request Standards

_The rules for every PR to this repo. Each rule is stated here once; other docs link to it._

## The flow

1. A hub ticket becomes a sub-issue in this repo. Read its acceptance criteria before you start.
2. Work in a git worktree (`.claude/worktrees/`) on a branch cut from `staging`.
3. Run `pnpm validate:ai` before pushing. CI runs the tests.
4. Open the PR against `staging`. Agents never target `main`, and never target `development` (the branch is kept, but it is not part of the flow).
5. The **AI Review** check runs: definition of done first (see [below](#tickets-line-and-ai-review)), focused reviews (see [below](#focused-reviewers)).
6. Review follows [`PR_REVIEW_GUIDE.md`](./PR_REVIEW_GUIDE.md). An agent may merge to `staging` once review passes and CI is green, unless the PR is over the [size](#size) limit.
7. Only the codebase owner merges `staging` into `main` ([`INTERNAL_PROD_CHECKLIST.md`](./INTERNAL_PROD_CHECKLIST.md)).
8. Once the PR merges, close its tickets and delete its branch and worktree (see [below](#after-merge)).

## PR description

The PR template (`.github/pull_request_template.md`) has the shape. Fill in:

- `Tickets:` first line (rules below).
- What changed and why.
- `## Why this is not split`, when the PR is over 1,100 changed lines ([Size](#size)).
- Breaking changes, and how to check the change, when either applies.
- Screenshots for UI changes.

There is no title convention.

## Tickets line and AI review

The AI review lives in the org's `LearnCraft-Spanish/.github` repo (`.github/workflows/ai-review.yml` and `prompts/`); this repo's caller is `.github/workflows/ai-review.yml`. The definition-of-done review reads the `Tickets:` line, checks the PR against each ticket's `## Acceptance criteria` / `## Done when` checklist and `## Decisions`, and publishes the **AI Review** check. Three focused reviewers also run (see [below](#focused-reviewers)).

- **`Tickets:` rule.** List every ticket the PR closes or advances, comma-separated: `Tickets: #340, LearnCraft-Spanish/lcs-ops#2`. A bare `#n` is a ticket in this repo; a ticket in another repo is `LearnCraft-Spanish/<repo>#n`. Branch names are not used. With no ticket the review only posts a warning and judges the PR against its own description.
- **Criteria CI already checks.** A criterion such as "tests pass" or "`pnpm validate:ai` passes" is shown as covered by a required CI check (the `ci-checks` list in `.github/workflows/ai-review.yml`), not as needing a human. The review does not wait for CI; branch protection holds the merge until those checks pass. Keep that list in step with the checks `staging` requires, minus AI Review itself.
- **`AI review skipped: <reason>` rule.** A line such as `AI review skipped: docs-only change to a long-lived branch` skips the review, and the check shows the reason as neutral. It only works on PRs whose base is **not** `main` or `staging`; on those two it is ignored and the review always runs. Draft PRs are not reviewed until marked ready for review.
- Criteria that need a human or happen after merge (for example "verified in staging") are listed in the review comment but do not block (on a release PR from `staging` to `main`, an unmet staging-verification item does). Only criteria that can be checked from the diff, and code that contradicts a ticket decision, block.

## Focused reviewers

Three reviewers run after definition of done. Each is a Claude Code subagent file in `.claude/agents/`; the file names its authority docs and what blocks, and holds no rules of its own. Improving an authority doc changes the review without editing the reviewer. Run one locally before opening a PR by asking Claude Code to use it.

| Reviewer     | File                     | Model  | Runs on                     | Authority                                                             |
| ------------ | ------------------------ | ------ | --------------------------- | --------------------------------------------------------------------- |
| boundaries   | `review-boundaries.md`   | Sonnet | `src/hexagon/**`            | the `BOUNDARIES.md` and `DECISIONS.md` files                          |
| tests        | `review-tests.md`        | Sonnet | `src/**`, `eslint-rules/**` | [`TESTING_STANDARDS.md`](./TESTING_STANDARDS.md) and the testing docs |
| PR standards | `review-pr-standards.md` | Haiku  | every PR                    | this file                                                             |

**Advisory during the trial.** All three are `"advisory": true` in the `reviewers` list of `.github/workflows/ai-review.yml`: they comment, but never fail **AI Review**. To make one blocking, remove its `"advisory": true`. Report a blocking finding that is not a clear rule break as a false block (a comment on the PR), so the reviewer file or the doc can be fixed.

## Size

Keep each PR to one concern. Changed lines are additions plus deletions (`git diff --shortstat origin/staging...HEAD`), excluding lockfiles (`pnpm-lock.yaml`, `package-lock.json`, `yarn.lock`) and `eslint-suppressions.json`.

- **Soft limit: 1,000 changed lines.** Up to 1,100 (10% over) is fine without a reason.
- **Over 1,100** (1,101 or more): split the PR. If it cannot be split, the PR body has a `## Why this is not split` section that says why.
- **An agent never merges a PR over 1,100 lines**, even with that section. It stops, tells the codebase owner in its conversation, with the PR link, and a human merges it.

## Checks before you open the PR

- `pnpm validate:ai` passes (lint, format, typecheck). No new entries in `eslint-suppressions.json`.
- Tests follow [`TESTING_STANDARDS.md`](./TESTING_STANDARDS.md); CI runs them.
- Architecture follows the `BOUNDARIES.md` files (`src/hexagon/**/BOUNDARIES.md`), which are the authority. Lint catches import direction only; see [`PR_REVIEW_GUIDE.md`](./PR_REVIEW_GUIDE.md#3-architecture) for what it misses.
- No secrets in the diff ([`SECRETS.md`](./SECRETS.md)).
- Docs touched by the change are updated.

## After merge

Nothing cleans up by itself. PRs merge into `staging`, and GitHub acts on `Closes #n` only for merges into `main`. The repo also does not delete head branches on merge. Whoever merges the PR cleans up straight away. If you find your PR already merged, clean up then.

1. **Close the tickets.** Take each ticket in the `Tickets:` line that the PR finishes. Comment that it was done in the PR, by its number, then close it as completed. The commands are in [`issue-tracker.md`](./agents/issue-tracker.md).
   - Leave a ticket open if the PR only advances it, or if it is a tracking or master ticket with sub-issues still open.
   - Leave it open too if it has a criterion that is checked after merge, such as "verified on the staging deploy", and nobody has checked it yet. Say in the comment what is left.
   - A ticket in another repo, such as `lcs-ops`, gets a comment only. Its owner closes it.
2. **Remove the worktree**: `git worktree remove .claude/worktrees/<name>`. Do this before deleting the branch, because git refuses to delete a branch that a worktree has checked out. If git also refuses because the worktree has uncommitted changes, stop and ask. Do not pass `--force`.
3. **Delete the branch** on `origin` and locally:
   - `git push origin --delete <branch>`
   - `git branch -D <branch>`, only after `git cherry origin/staging <branch>` prints no `+` lines. A `+` line is a commit that is not on `staging`.

**Never delete `main`, `staging` or `development`**, locally or on `origin`. This holds even when one of them is the head of a merged PR, as `staging` is in a release PR into `main`. Never delete a branch that has commits missing from `origin/staging` either, unless the user names it.

Work left behind gets swept by the `cleanup-merged-work` skill, which the owner runs. That includes sessions that ended before their PR merged, closed trial PRs and tickets nobody closed.

## Related

- [`PR_REVIEW_GUIDE.md`](./PR_REVIEW_GUIDE.md): what a reviewer checks
- [`TESTING_STANDARDS.md`](./TESTING_STANDARDS.md): test rules
- [`INTERNAL_PROD_CHECKLIST.md`](./INTERNAL_PROD_CHECKLIST.md): releasing `staging` to production
- [`ARCHITECTURE.md`](../src/hexagon/ARCHITECTURE.md): the pattern
