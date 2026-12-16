# Triage Labels

The skills speak in terms of five canonical triage roles. In this repo the label strings are the same as the role names. The `lcs-ops` hub owns the full label list (`documentation/agents/triage-labels.md` there); this file is a short copy, so edit the hub's.

| Role              | Label             | Meaning                                         |
| ----------------- | ----------------- | ----------------------------------------------- |
| `needs-triage`    | `needs-triage`    | The codebase owner needs to evaluate this issue |
| `needs-info`      | `needs-info`      | Waiting on the requester for more information   |
| `ready-for-agent` | `ready-for-agent` | Fully specified, ready for an AFK agent         |
| `ready-for-human` | `ready-for-human` | Requires human implementation                   |
| `wontfix`         | `wontfix`         | Will not be actioned                            |

Also used here: `thursday:decision`, `thursday:ask`, `thursday:discuss` (the weekly founder brief) and `waiting-on:*` (blocked on a person). See [Org rules](./issue-tracker.md#org-rules).

When a skill mentions a role (for example "apply the AFK-ready triage label"), use the label string from this table.
