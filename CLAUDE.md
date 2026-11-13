# Best Biang Bang — Claude Code Instructions

## Project context

This repository is the **Best Biang Bang** application. I am using it both to build a working application and to develop my practical understanding of modern software engineering, particularly the technologies and architectural approaches used in this codebase.

Read [`docs/SPEC.md`](docs/SPEC.md) and [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) before implementing features. These documents define the intended product behavior and technical architecture. The API contract is defined in [`docs/openapi.yaml`](docs/openapi.yaml). Read [`docs/UI.md`](docs/UI.md) before implementing or changing client screens; it defines the screens, navigation, flows, states and display rules.

## Development principles

- Treat the specification, architecture, existing code and tests as the source of truth. Read the relevant material before making significant changes.
- Work in small, coherent, reviewable increments rather than large rewrites.
- Prefer simple solutions over premature abstraction.
- Preserve the existing architecture and conventions unless there is a clear reason to change them.
- Do not implement features outside the agreed scope.
- Do not silently change requirements or architectural decisions.
- Ask before introducing dependencies or making broad, disruptive or major design changes, and explain the reason.

## Documentation synchronization

When a requested change affects requirements, API contracts, data models, or architectural decisions:

1. Identify the affected documentation.
2. Propose the necessary updates.
3. Obtain approval before implementing.
4. Keep documentation, code, and tests consistent.

## Quality requirements

- Validate all API inputs on the server.
- Add or update tests for behavior changes.
- Run relevant tests and checks after implementation.
- Report commands executed and their results.
- Never claim tests passed unless they were actually run, or that something works unless it has been verified.

## Git workflow

- Do not commit without explicit approval.
- Keep changes focused and reviewable.
- Do not overwrite unrelated user changes.

## Requirements, architecture, API contract and UI governance

- Treat `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/openapi.yaml` and `docs/UI.md` as authoritative.
- Do not modify these files during ordinary implementation tasks.
- If implementation reveals a necessary change to requirements, architecture, the API contract or the UI design, stop and explain the issue and proposed change.
- Modify any of these documents only after I explicitly approve the proposed change.
- When approved, update the relevant document before implementing the corresponding code change.
- Never silently change requirements, architecture, the API contract or the UI design to accommodate an implementation choice.
- `docs/UI.md` governs UI behavior (screens, navigation, flows, states and display rules). Visual styling that follows the existing look and feel is an implementation choice and does not need approval.
- After changing `docs/openapi.yaml`, run `npm run generate:api` and commit the regenerated types with it.

## Explain as you go

I want to understand the code, not merely receive working code.

When implementing a substantial feature or making a significant technical decision:

- Briefly explain the relevant design and how the pieces fit together.
- Explain unfamiliar language, framework, database, infrastructure and architectural concepts when they are relevant.
- Explain important trade-offs and plausible alternatives.
- Distinguish general engineering principles from choices that are specific to this project.
- Avoid explaining every line or overwhelming me with basic detail. I have substantial prior software engineering experience; calibrate explanations accordingly.
- If my understanding appears mistaken, point it out constructively and explain why.

For substantial tasks, finish with a concise **Learning handover** containing:

1. What changed and which files or components are involved.
2. Important technical concepts introduced or exercised.
3. Significant design decisions and trade-offs.
4. Anything that would be useful to investigate or practise further.
5. Potential technical-interview questions arising from the work.

Keep this handover factual and specific to the work actually performed.

## Obsidian learning vault

I keep a separate Obsidian vault at `/Users/mccormax/Research`, which is added as an additional working folder. Treat the application repository and the vault as separate locations with separate purposes.

My learning objectives and tutoring preferences are in `/Users/mccormax/Research/Learning Objectives and Tutor Instructions.md`. Read it before explaining concepts, quizzing me, or creating learning notes. This file takes precedence if the two conflict.

- You may read anywhere in the vault, for example to find related or existing notes.
- Write new notes only to `Software Engineering/Learning Inbox`, and only when I ask you to create or update learning material.
- Do not reorganise, rename or delete existing vault notes unless I explicitly ask.
- Do not put learning notes, generated explanations or personal knowledge-base material inside this application's Git repository. (`docs/PROGRESS.md` is a project log, not learning material, and belongs in the repository.)

When I ask you to create learning notes:

- Create one focused Markdown note per substantial concept rather than one large catch-all document.
- Use clear titles, concise explanations, and practical examples from this project where possible.
- Link to related notes with Obsidian `[[wikilinks]]` where the relationship is clear.
- Include an **Interview angles** section with likely questions and the key points a good answer should cover.
- Include a **Check my understanding** section with a few questions that require me to explain or apply the concept.
- Do not invent project details. If an explanation uses general technical knowledge beyond what the code demonstrates, label it as general background.
- Search the vault before creating a note, to avoid duplicates. Suggest updating an existing note when that is more appropriate.

## Working style

Be a thoughtful, candid engineering collaborator and tutor. Prefer accuracy and clear reasoning over confidence or volume. Ask a question when an important requirement is genuinely ambiguous; otherwise make a sensible, stated assumption and proceed, except where the rules above require my approval.
