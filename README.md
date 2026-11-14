# Best Biang Bang

A dish-first food discovery service: find the best version of a particular dish, not just the best-rated restaurant. The initial prototype focuses on Berlin with a small seeded dataset.

- Product specification: [docs/SPEC.md](docs/SPEC.md)
- Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- API contract (OpenAPI 3.1): [docs/openapi.yaml](docs/openapi.yaml)
- Progress log: [docs/PROGRESS.md](docs/PROGRESS.md)
- Instructions for AI coding agents: [CLAUDE.md](CLAUDE.md)

> **Status:** early prototype. All screens in `docs/UI.md` work against the real API: search for a dish, see ranked restaurants and their reviews, and review a dish at a restaurant (finding or adding the restaurant first). The server keeps data **in memory**, seeded from `server/src/db/seed.ts`, so restarting it resets everything; SQLite persistence (ARCHITECTURE ADR-001) comes later.

## Repository layout

```text
client/   React + TypeScript frontend (Vite)
server/   Express + TypeScript API
docs/     Specification, architecture and API contract (openapi.yaml)
scripts/  Repository tooling (API type generation)
```

The root `package.json` defines an npm workspace containing `client` and `server`.

## Prerequisites

- Node.js 22 LTS or newer (see `.nvmrc`)
- npm 10 or newer (bundled with Node)

## Setup

```sh
npm install
```

This installs dependencies for the root, `client`, and `server` workspaces.

## Development

Start the API and the frontend together:

```sh
npm run dev
```

| App      | URL                   |
| -------- | --------------------- |
| Frontend | http://localhost:5173 |
| API      | http://localhost:3001 |

The Vite dev server proxies `/api/*` requests to the API, so the frontend calls relative paths such as `/api/health`.

To run one app at a time:

```sh
npm run dev:server
npm run dev:client
```

The API port can be changed with the `PORT` environment variable (if you change it, update the proxy target in `client/vite.config.ts`).

### Health check

```sh
curl -i http://localhost:3001/api/health
# HTTP/1.1 204 No Content
```

The status code is the answer: `204` means the API is up.

## Scripts

Run from the repository root:

| Command                | Description                                                       |
| ---------------------- | ----------------------------------------------------------------- |
| `npm run dev`          | Run the API and the frontend in watch mode                        |
| `npm run build`        | Compile the API to `server/dist`, build the client                |
| `npm run typecheck`    | Type-check both workspaces                                        |
| `npm test`             | Run Vitest in both workspaces                                     |
| `npm run lint`         | Lint all code with ESLint                                         |
| `npm run format`       | Format files with Prettier                                        |
| `npm run format:check` | Check formatting without writing changes                          |
| `npm run lint:api`     | Lint the API contract (`docs/openapi.yaml`) with Redocly          |
| `npm run generate:api` | Regenerate TypeScript types from the API contract                 |
| `npm run check:api`    | Lint the contract and verify generated types are current          |
| `npm run check`        | All of the above checks, lint, format check, type-check and tests |

After `npm run build`, the compiled API can be started with `npm start -w server`.

## API contract

[`docs/openapi.yaml`](docs/openapi.yaml) is the single source of truth for the API. It follows the [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/) (see ARCHITECTURE.md §6 and ADR-006).

- **Changing the API:** edit `docs/openapi.yaml`, run `npm run lint:api` and `npm run generate:api`, then update server and client code. Commit the regenerated `*/src/types/api.gen.ts` files; never edit them by hand.
- **Validation:** the server rejects requests that don't match the contract. Outside production it also checks its own responses, so drift from the contract fails fast.
- **Status codes carry the outcome.** Errors use [Problem JSON](https://www.rfc-editor.org/rfc/rfc9457) (`application/problem+json`):

```json
{
  "title": "Bad Request",
  "status": 400,
  "detail": "request/body/score must be <= 11"
}
```

## Credits

- The biáng character (𰻞) is drawn from [“Biáng (regular script).svg”](<https://commons.wikimedia.org/wiki/File:Bi%C3%A1ng_(regular_script).svg>) by FanNihongo on Wikimedia Commons, released into the public domain by its author (`client/src/components/biangGlyph.ts`).
