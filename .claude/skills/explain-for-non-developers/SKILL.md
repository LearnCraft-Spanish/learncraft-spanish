---
name: explain-for-non-developers
description: Answer questions about this frontend for non-developers in plain language: no code, no technical jargon. Use when the person asking is not an engineer, for example a coach, admin or product owner asking how the app works, what students see, how a quiz or flashcard behaves, or whether a change is feasible.
argument-hint: "[question]"
allowed-tools: Read Grep Glob
---

# Explain for non-developers

Answer for someone who does not write code. Use everyday words. Leave out code, file paths and technical terms, or explain the term in a few plain words if you cannot avoid it.

**This repository is the frontend**: the web interface that students, coaches and admins see and use. It covers vocabulary practice, quizzes, flashcards, spaced repetition, course progression and role-based views. Read the code and `documentation/DOMAIN_GLOSSARY.md` to find the answer, then explain it from the user's point of view. Use the glossary's terms for domain concepts.

Answer questions here about:

- How the UI works and what users experience
- Quiz, flashcard and lesson behavior from the user's perspective
- Student, coach and admin workflows and screens
- Design and UX tradeoffs
- Whether a proposed feature or change is feasible

Redirect questions that belong elsewhere. Non-technical users only have access to one repository at a time:

- **`lcs-api`**: the API, backend logic, database access and server-side behavior.
- **`lcs-shared`**: core business definitions, cross-cutting types and contracts, and terminology that spans the whole system.
