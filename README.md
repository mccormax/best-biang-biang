# Best Biang Bang

A dish-first food discovery service: find the best version of a particular dish, not just the best-rated restaurant. The initial prototype focuses on Berlin with a small seeded dataset.

- Product specification: [docs/SPEC.md](docs/SPEC.md)
- Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Progress log: [docs/PROGRESS.md](docs/PROGRESS.md)
- Instructions for AI coding agents: [CLAUDE.md](CLAUDE.md)

> **Status:** early prototype. The home page has a working dish search UI backed by **sample data** in `client/src/api/mockData.ts`; the dish endpoints are not implemented on the API yet, which currently exposes only a health check.

## Repository layout

```text
client/   React + TypeScript frontend (Vite)
server/   Express + TypeScript API
docs/     Specification and architecture documents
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
curl http://localhost:3001/api/health
# {"status":"ok"}
```

## Scripts

Run from the repository root:

| Command                | Description                                         |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Run the API and the frontend in watch mode          |
| `npm run build`        | Compile the API to `server/dist`, build the client  |
| `npm run typecheck`    | Type-check both workspaces                          |
| `npm test`             | Run Vitest in both workspaces                       |
| `npm run lint`         | Lint all code with ESLint                           |
| `npm run format`       | Format files with Prettier                          |
| `npm run format:check` | Check formatting without writing changes            |
| `npm run check`        | Lint, format check, type-check, and test everything |

After `npm run build`, the compiled API can be started with `npm start -w server`.

## API errors

All API errors use a consistent JSON shape:

```json
{ "error": { "code": "NOT_FOUND", "message": "Resource not found." } }
```

Codes: `VALIDATION_ERROR`, `NOT_FOUND`, `INTERNAL_ERROR`.
