# Best Biang Bang — Claude Code Instructions

## Project context

This repository is the **Best Biang Bang** application, built spec-first with AI coding agents: the specification, architecture, API contract and UI design are written and approved first, and the code follows them.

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

## Working style

Be a thoughtful, candid engineering collaborator. Prefer accuracy and clear reasoning over confidence or volume. Ask a question when an important requirement is genuinely ambiguous; otherwise make a sensible, stated assumption and proceed, except where the rules above require my approval.
