# CLAUDE.md — LearnCraft Spanish

Instructions for AI agents working in this repository, the frontend: the web app students, coaches and admins use. This file is an index. Follow the link for the task you have.

## Rules

- **`BOUNDARIES.md` files are the authority on architecture.** `pnpm lint` enforces the import rules between layers, and a new violation fails CI; the `BOUNDARIES.md` of each layer you touch explains the rules and the reasons. Violations that already existed are recorded in `eslint-suppressions.json`: do not add to it, and run `pnpm lint:prune` after you fix some. Only the codebase owner edits `BOUNDARIES.md`, `DECISIONS.md` and ADRs.
- **Dependencies flow inward only**: Domain → Application → Infrastructure/Interface → Composition. This keeps business rules independent of the UI and the API.
- **Hooks have explicit return types**, so a hook's contract reads from its signature. `pnpm lint` enforces it (`@typescript-eslint/explicit-function-return-type` in `application/`), and `pnpm lint:styles` bans `!important`.
- **One use case per page.** An interface page calls exactly one use case hook, so each page has one place that composes its data.
- **New code goes in `src/hexagon/`.** Do not extend the legacy code outside it.
- **Every PR description starts with a `Tickets:` line**, such as `Tickets: #123, LearnCraft-Spanish/lcs-ops#2`. The AI Review check reads those tickets to judge the PR. See [PR_STANDARDS](./documentation/PR_STANDARDS.md#tickets-line-and-ai-review).
- **Env vars come from Doppler.** Only public values get a `VITE_` prefix, because they ship in the browser bundle. Read [SECRETS](./documentation/SECRETS.md) before adding a variable or touching CI or Netlify secrets.

## How we work

- Open PRs against `staging`. Agents may merge to `staging` after review, and never to `main`.
- Work in a git worktree (`.claude/worktrees/`), not in the shared checkout.
- After your PR merges, close its tickets and delete its branch and worktree. Never delete `main`, `staging` or `development`. The steps are in [PR_STANDARDS](./documentation/PR_STANDARDS.md#after-merge).
- Tickets usually come from the `lcs-ops` hub, as sub-issues here. Read the ticket's acceptance criteria before you start.
- In cloud sessions `gh issue` and `gh pr` fail, because the GitHub proxy blocks GraphQL. Use `gh api` (REST) with the full repo path; [issue-tracker.md](./documentation/agents/issue-tracker.md) has the commands.
- `.claude/settings.json` makes agents ask before commands that print secrets (`doppler secrets`, `printenv`, `env`), so a secret never lands in a transcript unseen.
- `pnpm start` loads env vars with `doppler run`, which needs network access and the Doppler CLI. Cloud sessions have no Doppler: `.claude/hooks/cloud-install.sh` installs dependencies there (it needs `GH_PACKAGE_KEY`), and the app runs with placeholder values.

```bash
pnpm validate:ai          # lint + format + typecheck; run before pushing
pnpm test:hexagon:ai      # hexagon tests, once, mocked; no backend needed
pnpm build
```

Cloud sessions have no Doppler; the placeholder env block that runs the app without it is in [SECRETS](./documentation/SECRETS.md#run-without-doppler). All scripts are in [SCRIPTS](./documentation/SCRIPTS.md).

## Read this when

| When you                        | Read                                                                                                                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| start in this repo              | [ONBOARDING](./documentation/ONBOARDING.md), the map of every doc                                                                                                              |
| edit under `src/hexagon/`       | [`src/hexagon/CLAUDE.md`](./src/hexagon/CLAUDE.md), then the layer's `BOUNDARIES.md`                                                                                           |
| build a feature                 | [FEATURE_WORKFLOW](./documentation/FEATURE_WORKFLOW.md) (inside-out: Domain, Application, Infrastructure, Interface) and [COMMON_PATTERNS](./documentation/COMMON_PATTERNS.md) |
| write tests                     | [TESTING_STANDARDS](./documentation/TESTING_STANDARDS.md) (policy), then the `write-hexagon-test` skill (how-to)                                                               |
| review or open a PR             | [PR_STANDARDS](./documentation/PR_STANDARDS.md) and [PR_REVIEW_GUIDE](./documentation/PR_REVIEW_GUIDE.md)                                                                      |
| judge an architecture question  | [ENGINEERING_DOCTRINE](./documentation/ENGINEERING_DOCTRINE.md) and [ARCHITECTURE](./src/hexagon/ARCHITECTURE.md)                                                              |
| touch legacy code               | [MIGRATION_GUIDE](./documentation/MIGRATION_GUIDE.md)                                                                                                                          |
| need a domain term              | [DOMAIN_GLOSSARY](./documentation/DOMAIN_GLOSSARY.md); cross-system terms live in `lcs-shared`                                                                                 |
| hit a build or test failure     | [TROUBLESHOOTING](./documentation/TROUBLESHOOTING.md)                                                                                                                          |
| use the issue tracker or labels | [documentation/agents/](./documentation/agents/issue-tracker.md)                                                                                                               |

## Skills

In `.claude/skills/`:

- `standards-audit`: manual; reports architecture drift in `src/hexagon/`, changes nothing.
- `visual-gauntlet`: manual; Auth0-free screenshots of redesign specimens. The rules live in the skill, the harness in [`.gauntlet/README.md`](./.gauntlet/README.md).
- `write-hexagon-test`: how to write a hexagon test or `.mock.ts`: choosing the mock, `override*()`, factories, running one file.
- `orchestrate-test-slices`: manual; runs a wave of test-slice tickets through writer and reviewer agents.
- `migrate-legacy-table-to-hexagon`: manual; moves one legacy table hook into the hexagon.
- `cleanup-merged-work`: manual; finds merged branches, leftover worktrees and tickets nobody closed, and cleans them up once you approve the list.
- `explain-for-non-developers`: answers questions about the app in plain language, with no code.
