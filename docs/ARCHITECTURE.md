# Best Biang Bang — Architecture

**Version:** 0.1  
**Status:** Initial MVP architecture

## 1. Architectural Goals

The architecture should:

- Support rapid local development and prototyping.
- Be straightforward for a developer and AI coding agent to understand.
- Keep the frontend, API, and persistence concerns separated.
- Make core business logic easy to test.
- Avoid unnecessary infrastructure and abstractions.

This is a small full-stack application, not a production-scale platform.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Build tooling | Vite |
| Backend | Node.js, TypeScript, Express |
| Database | SQLite |
| SQLite driver | better-sqlite3 |
| API contract | OpenAPI 3.1, Redocly CLI (linting), openapi-typescript (types), express-openapi-validator |
| Testing | Vitest, React Testing Library |
| Version control | Git |

The frontend and backend share a repository but run as separate applications during development.

## 3. System Overview

```text
Browser
  |
  | React + TypeScript
  | Vite development server
  |
  | HTTP / JSON
  v
Express API
  |
  | Validation
  | Business logic
  | Data access
  v
SQLite database
```

### Frontend responsibilities

- Render dish search and results.
- Display rankings and offering details.
- Collect and submit reviews.
- Handle loading, empty, and error states.
- Communicate with the backend through HTTP.

### Backend responsibilities

- Expose REST endpoints.
- Validate requests and return structured errors.
- Implement ranking and review business logic.
- Read and write application data.
- Persist data in SQLite.

### Database responsibilities

- Store dishes, restaurants, offerings, and reviews.
- Enforce primary keys and foreign-key relationships.
- Persist data across application restarts.

## 4. Repository Structure

```text
best-biang-bang/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api/
│   │   ├── types/          # includes api.gen.ts (generated)
│   │   ├── utils/
│   │   └── main.tsx
│   ├── index.html
│   └── package.json
├── server/
│   ├── src/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── types/          # api.gen.ts (generated)
│   │   └── index.ts
│   ├── tests/
│   └── package.json
├── docs/
│   ├── SPEC.md
│   ├── ARCHITECTURE.md
│   └── openapi.yaml        # API contract (source of truth)
├── scripts/                # repository tooling, e.g. API type generation
├── redocly.yaml            # OpenAPI lint configuration
├── package.json
└── README.md
```

The structure is intentionally simple. Additional packages or layers should only be introduced when they solve a demonstrated problem.

`client/src/utils/` holds small, pure helper functions that are not React components and do not call the API, such as the text matching used by dish search. Keep them free of UI state so they can be unit tested on their own.

## 5. Data Model

### Dish

```text
Dish
  id          INTEGER PRIMARY KEY
  name        TEXT NOT NULL
  description TEXT
```

### Restaurant

```text
Restaurant
  id      INTEGER PRIMARY KEY
  name    TEXT NOT NULL
  address TEXT
```

### DishOffering

```text
DishOffering
  id            INTEGER PRIMARY KEY
  dish_id       INTEGER NOT NULL REFERENCES Dish(id)
  restaurant_id INTEGER NOT NULL REFERENCES Restaurant(id)

  UNIQUE(dish_id, restaurant_id)
```

### Review

```text
Review
  id               INTEGER PRIMARY KEY
  dish_offering_id INTEGER NOT NULL REFERENCES DishOffering(id)
  score            REAL NOT NULL CHECK(score >= 0 AND score <= 10)
  text             TEXT
  created_at       TEXT NOT NULL
```

The average score and review count are calculated from reviews rather than stored separately. This avoids maintaining redundant aggregate data during the prototype.

## 6. API Design

The API contract is defined in [`openapi.yaml`](openapi.yaml) (OpenAPI 3.1). **That file is the single source of truth** for paths, parameters, request and response bodies, and status codes. This section summarizes it and records the conventions it follows; if they ever disagree, `openapi.yaml` wins and this section must be corrected.

### Conventions

The API follows the [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/), with the deviations listed in ADR-006.

- **Base path:** all endpoints are served under `/api`.
- **Status codes carry the outcome.** Clients decide success or failure from the HTTP status code, never from a field in the body.
- **Property and parameter names** use `snake_case` (e.g. `average_score`, `dish_id`).
- **Responses are always JSON objects.** Collections are wrapped as `{ "items": [...] }` so metadata such as pagination can be added later without breaking clients.
- **Absent vs null:** optional values (`description`, `address`, `text`) are omitted when absent. `average_score` is always present and is `null` for an offering without reviews.
- **Timestamps** are RFC 3339 strings in UTC (e.g. `2026-11-13T09:30:00Z`).

### Endpoints

| Method and path | Purpose | Success | Errors |
| --- | --- | --- | --- |
| `GET /health` | Liveness check | `204` no body | — |
| `GET /dishes?q=` | Search dishes by name (case-insensitive, partial). Without `q`, returns all dishes. | `200` `{ items: Dish[] }` | `400` |
| `GET /dishes/{dish_id}/offerings` | Ranked offerings for a dish | `200` `{ items: OfferingSummary[] }` | `400`, `404` |
| `GET /offerings/{offering_id}` | An offering with its dish, restaurant and reviews | `200` `Offering` | `400`, `404` |
| `POST /offerings/{offering_id}/reviews` | Submit a review | `201` `Review` | `400`, `404` |

Offerings are ranked by average score (highest first), then review count (highest first), then restaurant name (alphabetical). Offerings without reviews come last.

Example offering summary:

```json
{
  "id": 1,
  "restaurant": { "id": 1, "name": "Example Restaurant", "address": "Berlin" },
  "average_score": 8.7,
  "review_count": 12
}
```

### Using the contract

- **Linting:** `npm run lint:api` checks `openapi.yaml` with Redocly CLI.
- **Types:** `npm run generate:api` generates TypeScript types from the contract into `client/src/types/api.gen.ts` and `server/src/types/api.gen.ts`. Generated files are committed and never edited by hand; `npm run check` fails if they are out of date.
- **Server validation:** `express-openapi-validator` validates every request against the contract and rejects invalid ones with `400`. Outside production it also validates responses, so the server cannot silently drift from the contract. Rules that JSON Schema expresses poorly (such as "at most one decimal place") are validated in server code.
- **Changing the API:** update `openapi.yaml` first, lint it, regenerate types, then change server and client code.

## 7. Error Handling

Errors use **Problem JSON** ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)) with the media type `application/problem+json`:

```json
{
  "title": "Bad Request",
  "status": 400,
  "detail": "request/body/score must be <= 10"
}
```

- The **HTTP status code** is authoritative; `status` in the body is an advisory copy, as RFC 9457 defines.
- `title` is the standard reason phrase for the status code. `type` is omitted, which RFC 9457 defines as `about:blank` (no problem type beyond the status code).
- `detail` explains this occurrence for a client developer. For `5xx` errors it is generic, so internal details are never exposed.

Status codes used:

- `400 Bad Request`: malformed JSON or data that violates the contract or validation rules
- `404 Not Found`: unknown path, or the requested resource does not exist
- `405 Method Not Allowed`: known path, unsupported method
- `500 Internal Server Error`: unexpected server error
- `501 Not Implemented`: operation defined in the contract but not yet implemented (development only)

The frontend should display useful messages without exposing internal server details.

## 8. Testing Strategy

### Unit tests

- Rating average calculation
- Ranking and tie-breaking
- Score validation
- Review input validation

### Integration tests

- Dish search against SQLite
- Retrieving ranked offerings
- Submitting and persisting a review
- Structured API errors

### Contract tests

- Requests that violate `openapi.yaml` are rejected with Problem JSON.
- Server responses are validated against `openapi.yaml` during tests.
- Client sample data and API code are type-checked against the generated contract types.

### Frontend tests

- Search interaction
- Rendering ranked offerings
- Review submission and error states

Tests should use an isolated test database rather than the development database.

## 9. Development Workflow

- Vite runs the frontend development server.
- Express runs the backend API.
- Vite proxies `/api` requests to Express.
- API changes start in `openapi.yaml`; types are regenerated with `npm run generate:api`.
- SQLite stores local application data.
- A seed script populates sample data.
- Environment-specific configuration is kept out of source control.

## 10. Architecture Decisions

### ADR-001: SQLite for persistence

**Decision:** Use SQLite.

**Rationale:** The application is a local prototype with modest data requirements. SQLite provides persistence without requiring a separate database server.

### ADR-002: Calculate ratings from reviews

**Decision:** Calculate average scores and review counts when retrieving offerings.

**Rationale:** The dataset is small, and calculating aggregates avoids redundant state and update inconsistencies.

### ADR-003: No authentication in the MVP

**Decision:** Allow anonymous review submission.

**Rationale:** Authentication would add substantial scope without being necessary to validate the core dish-ranking experience.

### ADR-004: Separate frontend and backend applications

**Decision:** Use a React/Vite client and an Express API in one repository.

**Rationale:** This provides practical full-stack experience while keeping the deployment and development setup simple.

### ADR-005: Contract-first API with OpenAPI

**Decision:** Define the API in `docs/openapi.yaml` (OpenAPI 3.1) before implementing it, and derive types and validation from that file rather than maintaining them by hand.

**Rationale:** One machine-readable contract keeps client, server, tests and documentation consistent. A contract change that breaks the client or server becomes a type error or a failing test instead of a runtime surprise.

**Alternatives considered:** OpenAPI 2.0 (Swagger) was rejected because current type-generation and validation tools support only OpenAPI 3, and 2.0 cannot express nullable values or per-response media types such as `application/problem+json` without vendor extensions. Code-first generation (deriving the spec from server code) was rejected because the contract should be reviewable before implementation.

### ADR-006: Follow the Zalando RESTful API Guidelines

**Decision:** Use the [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/) as the reference for API design: status codes convey outcomes, Problem JSON for errors, `snake_case` property names, and JSON objects (never bare arrays) as top-level responses.

**Rationale:** A widely used, published guideline settles design questions consistently and reflects common industry practice.

**Deviations:**

- **`/api` base path.** Zalando recommends against an `/api` base path. It is kept because it lets the Vite development proxy, and a production deployment on one domain, route API requests separately from the frontend.
- **No pagination yet.** Collections are small in the MVP. The `{ "items": [...] }` wrapper allows pagination to be added later without a breaking change.
- **Reduced API metadata.** The contact information has no `email`, since the API is not published to an API portal or supported by a team mailbox.
