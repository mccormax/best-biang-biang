# Best Biang Bang — Claude Code Instructions

## Project context

Read `SPEC.md` and `ARCHITECTURE.md` before implementing features.

These documents define the intended product behavior and technical architecture.

## Development principles

- Work in small, reviewable increments.
- Prefer simple solutions over premature abstraction.
- Do not implement features outside the agreed scope.
- Do not silently change requirements or architectural decisions.
- Ask before introducing dependencies or major design changes.

## Documentation synchronization

When a requested change affects requirements, API contracts, data models, or architectural decisions:

1. Identify the affected documentation.
2. Propose the necessary updates.
3. Obtain approval before implementing.
4. Keep documentation, code, and tests consistent.

## Quality requirements

- Validate all API inputs on the server.
- Add or update tests for behavior changes.
- Run relevant tests after implementation.
- Report commands executed and their results.
- Never claim tests passed unless they were actually run.

## Git workflow

- Do not commit without explicit approval.
- Keep changes focused and reviewable.
- Do not overwrite unrelated user changes.
