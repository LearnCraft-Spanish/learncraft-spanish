# Domain Docs

How the engineering skills read and update this repo's domain documentation. Where a skill says `GLOSSARY.md` or "ADR", use this mapping:

| Skill says          | In this repo                                                                                                                                                                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GLOSSARY.md`       | `documentation/DOMAIN_GLOSSARY.md`                                                                                                                                                                                                                                          |
| `docs/adr/`, an ADR | `documentation/adr/` for a cross-cutting decision (one that spans the app or its tooling, such as secrets handling). Layer rules go in the `DECISIONS.md` of the layer they touch (`src/hexagon/<layer>/DECISIONS.md`, or `src/hexagon/DECISIONS.md` for cross-layer rules) |

This repo has no root `GLOSSARY.md`, `GLOSSARY-MAP.md` or `docs/adr/`; ADRs are in `documentation/adr/`.

## Before exploring

Read `documentation/DOMAIN_GLOSSARY.md`, the ADRs in `documentation/adr/`, `src/hexagon/DECISIONS.md` and the `DECISIONS.md` of every layer you are about to touch. Each sits beside a `BOUNDARIES.md`, which stays the authority on the rules.

## Writing

- **Glossary**: add or edit entries in `DOMAIN_GLOSSARY.md` under the matching `##` section, in the existing format: `**Term**:`, a one-or-two-sentence definition, and an `_Avoid_:` line for rejected synonyms.
- **Decisions and boundaries**: only the codebase owner edits `DECISIONS.md`, ADRs and `BOUNDARIES.md`. Propose a change in your report or PR instead.

## Use the glossary's terms

When your output names a domain concept (an issue title, a proposal, a test name), use the term as the glossary defines it. If the concept is not in the glossary, either you are inventing language the project does not use, or there is a gap to note for the owner.

If your output contradicts an existing decision, say so explicitly rather than silently overriding it.
