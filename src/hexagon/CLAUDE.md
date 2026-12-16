# Working in `src/hexagon/`

- Before you edit under a layer, read that layer's `BOUNDARIES.md`. It holds the rules and is the authority.
- The reasons for the rules are in the `DECISIONS.md` beside it. Ask questions about a decision, but do not change it.
- Only Blake edits `BOUNDARIES.md`, `DECISIONS.md` and ADRs. If a rule looks wrong or blocks the work, say so in your report or PR instead of editing the file.
- The boundary lint does not run yet, so passing `pnpm lint` does not show that a change follows `BOUNDARIES.md`.
