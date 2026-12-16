# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues in `LearnCraft-Spanish/learncraft-spanish`. Work is usually delegated from tickets in the `lcs-ops` hub (see [Org rules](#org-rules)).

## Commands that work in cloud sessions

In Claude Code cloud sessions the GitHub proxy blocks GraphQL, so `gh issue …` and most `gh pr …` subcommands fail. Use `gh api` with a REST path, and always pass the repo explicitly: `gh` cannot infer it from `git remote -v` in the cloud, and a local clone's remote is not a safe default either. Below, `R` is `repos/LearnCraft-Spanish/learncraft-spanish`. Write long text to a file and pass it with `-F body=@file.md`.

| Task                                      | Command                                                                                                                                             |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create an issue                           | `gh api --method POST R/issues -f title=… -F body=@file.md -f 'labels[]=name'`                                                                      |
| Read an issue                             | `gh api R/issues/<n>` and `gh api R/issues/<n>/comments --paginate`                                                                                 |
| List open issues                          | `gh api 'R/issues?state=open&labels=<label>&per_page=100' --paginate`, then drop items that have a `.pull_request` key                              |
| Comment on an issue or PR                 | `gh api --method POST R/issues/<n>/comments -F body=@file.md`                                                                                       |
| Add a label                               | `gh api --method POST R/issues/<n>/labels -f 'labels[]=<name>'`                                                                                     |
| Remove a label                            | `gh api --method DELETE R/issues/<n>/labels/<name>`                                                                                                 |
| Close an issue                            | comment as above, then `gh api --method PATCH R/issues/<n> -f state=closed -f state_reason=completed` (`not_planned` for dropped work)              |
| Read a PR                                 | `gh api R/pulls/<n>`; its diff: add `-H 'Accept: application/vnd.github.diff'`                                                                      |
| PR conversation, inline comments, reviews | `R/issues/<n>/comments`, `R/pulls/<n>/comments`, `R/pulls/<n>/reviews`                                                                              |
| Open a PR                                 | `gh api --method POST R/pulls -f title=… -f head=<branch> -f base=staging -F body=@file.md` (add `-F draft=true` for a draft)                       |
| Merge a PR into `staging`                 | `gh api --method PUT R/pulls/<n>/merge -f merge_method=merge`                                                                                       |
| Assign someone                            | `gh api --method POST R/issues/<n>/assignees -f 'assignees[]=<login>'` (REST does not resolve `@me`; get your login with `gh api user --jq .login`) |
| Tell whether `#42` is an issue or a PR    | `gh api R/issues/42`; it has a `pull_request` key when it is a PR                                                                                   |

Marking a draft PR ready for review (`gh pr ready`) and changing a board status have no REST endpoint. From a cloud session, say in your comment that the status needs moving, or that the PR needs marking ready.

On a local machine the usual subcommands work as well, with `-R LearnCraft-Spanish/learncraft-spanish`. The AI Review check runs in GitHub Actions, where `gh pr` works, so it is not affected.

## When a skill says "publish to the issue tracker"

Create a GitHub issue with the command above.

## When a skill says "fetch the relevant ticket"

Read the issue and its comments with the commands above.

## Org rules

_Copied from lcs-ops; edit there._ The hub keeps one tracker for the whole org, and this repo follows its conventions.

- **Hub tickets.** Work is planned in the `lcs-ops` hub. A `master` ticket there holds sub-issues from any repo in the org (at most 100 per parent), and each sub-issue is written to stand alone for an agent in its own repo.
- **`Part of` line.** A sub-issue's body starts with `Part of LearnCraft-Spanish/lcs-ops#<master>`. Link an existing issue as a sub-issue with `gh api --method POST repos/LearnCraft-Spanish/lcs-ops/issues/<master>/sub_issues -F sub_issue_id=<child database id>`; the child's database id is `gh api R/issues/<n> --jq .id`, not its number.
- **Board.** Every open hub item and every delegated sub-issue sits on the "LCS Command Center" org project. Its Status moves Inbox → Ready for agent or Ready for human → In progress → In review (PR open, or a stakeholder reviewing in staging) → Done, with Waiting for work blocked on a person. Move it to In review when you open the PR. When an issue is closed later than the work finished, write the real completion date in its body.
- **Labels.** `ready-for-agent` and `ready-for-human` say who picks the work up; the short list is in [triage-labels.md](./triage-labels.md).
- **`thursday:*`** labels (`decision`, `ask`, `discuss`) feed the weekly founder brief. Close a `thursday:decision` with a comment that starts `Decision:`; that comment is the log entry.
- **`waiting-on:*`** labels mark work blocked on a person (or on `language-expert` or `student`). Add the label the moment the wait starts and remove it the moment it ends, and pair it with Status Waiting.
