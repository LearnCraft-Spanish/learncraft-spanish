---
name: cleanup-merged-work
description: Sweep up after merged work in learncraft-spanish. It finds merged and abandoned branches (local and on origin), leftover worktrees under .claude/worktrees/, and open tickets whose PR has merged. It reports them, waits for the user to approve the list, then deletes and closes. It never deletes main, staging or development. Use when asked to clean up branches, worktrees or issues after work is merged, or to find what is done and needs closing.
disable-model-invocation: true
argument-hint: '[report-only]'
---

# Cleanup merged work

Agents clean up after their own PRs ([`PR_STANDARDS.md`](../../../documentation/PR_STANDARDS.md#after-merge)). This skill sweeps up what they leave behind: sessions that ended before their PR merged, closed trial PRs and tickets nobody closed.

It works in three steps: gather, report, then clean up only what the user approves. With the argument `report-only`, stop after the report.

Below, `R` is `repos/LearnCraft-Spanish/learncraft-spanish`. Every GitHub step uses `gh api` (REST), so the skill also works in cloud sessions.

## Never delete

- **`main`, `staging` and `development`**, locally or on `origin`. Leave them out of every list, even when one is the head of a merged PR, as `staging` is in a release PR.
- **A worktree with changes.** That means `git -C <worktree> status --porcelain` prints anything, untracked files included. Never pass `--force`.
- **A branch with unmerged work**: `git cherry origin/staging <branch>` prints `+` lines. The one exception is a branch whose PR was closed without merging, and only if the user approves it by name or by group (for example "all the `trial/*` branches").
- **A branch with an open PR.**
- **The branch the shared checkout has checked out, and the worktree this session runs in.**

## 1. Gather (read-only)

Run `git fetch --prune origin` first, so every check below compares against the current `origin/staging`.

**Branches.**

- Local branches: `git for-each-ref refs/heads --format='%(refname:short)|%(upstream:track)|%(committerdate:short)'`. `[gone]` means the remote branch was deleted.
- Remote branches: `git for-each-ref refs/remotes/origin --format='%(refname:lstrip=3)|%(committerdate:short)'`. Skip `HEAD`.
- Unmerged work in each branch: `git cherry origin/staging <branch> | grep -c '^+'`. This works for merge commits and for cherry-picked or rebased work.
- The branch's PR: `gh api "R/pulls?state=all&head=LearnCraft-Spanish:<branch>" --jq '.[] | [.number, .state, .merged_at] | @tsv'`. No PR, with nothing unmerged, means a scratch branch, such as a `claude/*` worktree branch.

**Worktrees.** Use `git worktree list --porcelain`. For each worktree, record its path, its branch (or detached HEAD) and its `git status --porcelain` line count.

**Tickets.**

- Recent merged PRs into `staging`: `gh api "R/pulls?state=closed&base=staging&sort=updated&direction=desc&per_page=100" --jq '.[] | select(.merged_at) | [.number, .merged_at, (.body // "" | split("\n")[0])] | @tsv'`.
- Take each same-repo `#n` from those `Tickets:` lines and check its state: `gh api R/issues/<n> --jq '[.state, .title] | @tsv'`. An open one is a candidate.
- For each candidate, read the ticket, its comments and the PR body. Then decide:
  - **Close it** when the PR finishes the ticket.
  - **Leave it open** when:
    - the PR only advances it ("part 2 of 4", "Part of #n");
    - it is a tracking ticket with open sub-issues (`gh api R/issues/<n>/sub_issues --jq '.[] | [.number, .state] | @tsv'`);
    - it has a criterion checked after merge, such as "verified on the staging deploy", that nobody has confirmed.
- A ticket in another repo (`LearnCraft-Spanish/<repo>#n`) is reported, never closed.

**A deeper pass, only if the user asks.** For each older open issue, check whether `origin/staging` already does what it asks, or whether a later ticket overtook it. Read the code the ticket names. Do not judge from titles.

**The shared checkout.** Run `git -C <repo root> status -sb`. Report it if it is behind `origin/staging`.

## 2. Report, then stop

Show one list, grouped:

1. **Safe to delete.** The PR merged, or there is no PR, and nothing is unmerged. Show each branch (local, remote or both) with its worktree and its PR number.
2. **Closed without merging.** These need approval by name or group. Show each branch's PR and the reason it closed.
3. **Tickets to close.** Show each ticket with the PR that finished it, and whether it closes as completed or as not planned (superseded).
4. **Kept.** Show each protected branch, dirty worktree, open PR and branch with unmerged work, with its reason, and the tickets left open with theirs.
5. **The shared checkout**, if it is behind.

Then ask which groups or items to clean up. Change nothing before the answer. A request to clean up an earlier list is not approval of this one.

## 3. Clean up what was approved

Work in this order: git refuses to delete a branch that a worktree has checked out.

1. **Worktrees.** Run `git worktree remove <path>` for each one, then `git worktree prune`. Each worktree has its own `node_modules`, so a batch can take minutes: run it in the background. If one refuses, skip it and report it.
2. **Local branches.** Run `git branch -D <branch>` only for approved names. Use `-D`, not `-d`: you already checked `git cherry` against `origin/staging`, and `-d` compares against a local branch that may be stale.
3. **Remote branches.** Run `git push origin --delete <branch> [<branch> ...]`.
4. **Tickets.**
   - Comment first: `gh api --method POST R/issues/<n>/comments -f body="Done in #<PR> (merged <YYYY-MM-DD>)."`
   - Then close: `gh api --method PATCH R/issues/<n> -f state=closed -f state_reason=completed`. Use `not_planned` for superseded work, and name what superseded it in the comment.
   - If the ticket closes later than the work finished, write the real completion date in its body, as the org rules require. Append it: `gh api R/issues/<n> --jq .body > body.md`, then `printf '\n\nCompleted: <YYYY-MM-DD>\n' >> body.md`, then `gh api --method PATCH R/issues/<n> -F body=@body.md`.
   - If the closed ticket is a sub-issue of an `lcs-ops` ticket, say that its hub board status needs moving to Done. There is no REST endpoint for that.
5. **The shared checkout**, if approved: `git -C <repo root> merge --ff-only origin/staging`. Only do this when it is on `staging` and its tracked files are unchanged. Untracked files may stay, as long as `origin/staging` has nothing at the same paths.

## 4. Report what was done

Give counts and names: branches deleted (local and remote), worktrees removed, tickets closed (with links) and anything that failed or was skipped, with the reason.
