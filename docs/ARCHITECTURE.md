# Best Biang Bang — Architecture

**Version:** 0.3  
**Status:** MVP architecture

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
| Client routing | React Router (declarative mode) |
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

- Map URLs to screens with React Router, as defined in [`UI.md`](UI.md) §2.
- Render dish search and results. The MVP dish list is small, so the client loads all dishes once and filters them locally as the user types, using the text matching rules (SPEC FR-7).
- Display rankings and offering details, including each offering's score distribution. Display order comes from the API; the client does not re-rank.
- Collect and submit reviews, including finding or adding the restaurant.
- Handle loading, empty, and error states.
- Communicate with the backend through HTTP.

### Backend responsibilities

- Expose REST endpoints.
- Validate requests and return structured errors.
- Implement score summaries, ranking, list limits, review and restaurant duplicate-detection business logic.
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
│   │   ├── pages/          # one component per screen / route (UI.md §2)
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
│   ├── openapi.yaml        # API contract (source of truth)
│   └── UI.md               # screens, navigation, flows and states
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
  score            INTEGER NOT NULL CHECK(score >= 1 AND score <= 11)
  text             TEXT
  created_at       TEXT NOT NULL
```

Score summaries (review count, mean, median and distribution) are calculated from reviews rather than stored separately. This avoids maintaining redundant aggregate data during the prototype.

## 6. API Design

The API contract is defined in [`openapi.yaml`](openapi.yaml) (OpenAPI 3.1). **That file is the single source of truth** for paths, parameters, request and response bodies, and status codes. This section summarizes it and records the conventions it follows; if they ever disagree, `openapi.yaml` wins and this section must be corrected.

### Conventions

The API follows the [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/), with the deviations listed in ADR-006.

- **Base path:** all endpoints are served under `/api`.
- **Status codes carry the outcome.** Clients decide success or failure from the HTTP status code, never from a field in the body.
- **Property and parameter names** use `snake_case` (e.g. `median_score`, `dish_id`).
- **Responses are always JSON objects.** Collections are wrapped as `{ "items": [...] }` so metadata such as pagination can be added later without breaking clients.
- **Short, curated lists (ADR-011).** Where a list's order carries meaning, the server applies a documented rule, such as the ranking for offerings. Clients cannot choose a sort order. Lists that can grow take a `limit` parameter (default 10, maximum 50) instead of being paged.
- **Absent vs null:** optional values (`description`, `address`, `text`) are omitted when absent. `mean_score` and `median_score` are always present and are `null` for an offering without reviews.
- **Timestamps** are RFC 3339 strings in UTC (e.g. `2026-11-13T09:30:00Z`).

### Endpoints

| Method and path | Purpose | Success | Errors |
| --- | --- | --- | --- |
| `GET /health` | Liveness check | `204` no body | — |
| `GET /dishes?q=` | Search dishes by name (case-insensitive, partial). Without `q`, returns all dishes. | `200` `{ items: Dish[] }` | `400` |
| `GET /dishes/{dish_id}/offerings?limit=` | The best offerings for a dish, in ranked order | `200` `{ items: OfferingSummary[] }` | `400`, `404` |
| `POST /dishes/{dish_id}/reviews` | Review the dish at the restaurant given by `restaurant_id` in the body, creating the offering if needed | `201` `Review` | `400`, `404` |
| `GET /restaurants?q=&limit=` | Search restaurants by name, ordered by name. Without `q`, all restaurants are candidates. | `200` `{ items: Restaurant[] }` | `400` |
| `POST /restaurants` | Add a restaurant, or return the existing match | `201` `Restaurant` (created), `200` `Restaurant` (existing) | `400` |
| `GET /restaurants/{restaurant_id}` | A single restaurant | `200` `Restaurant` | `400`, `404` |
| `GET /offerings/{offering_id}` | An offering with its dish, restaurant and reviews | `200` `Offering` | `400`, `404` |

Offerings are ranked in three groups (SPEC FR-2): ranked (at least 3 reviews), not enough reviews yet (1 or 2), and unrated. Within the first two groups the order is median score, then mean score, then review count (each highest first), then restaurant name; unrated offerings are ordered by name. The response is cut to `limit` after ranking (ADR-010, ADR-011).

Search (`q`) and restaurant duplicate detection use the text matching rules in SPEC FR-7. `POST /restaurants` is get-or-create (ADR-008), and `POST /dishes/{dish_id}/reviews` creates the review and, if needed, the offering in one transaction (ADR-007).

Example offering summary:

```json
{
  "id": 1,
  "restaurant": { "id": 1, "name": "Example Restaurant", "address": "Berlin" },
  "review_count": 12,
  "mean_score": 8.416666666666666,
  "median_score": 8,
  "score_distribution": [
    { "score": 1, "count": 0 },
    { "score": 2, "count": 0 },
    …
    { "score": 11, "count": 3 }
  ]
}
```

### Using the contract

- **Linting:** `npm run lint:api` checks `openapi.yaml` with Redocly CLI.
- **Types:** `npm run generate:api` generates TypeScript types from the contract into `client/src/types/api.gen.ts` and `server/src/types/api.gen.ts`. Generated files are committed and never edited by hand; `npm run check` fails if they are out of date.
- **Server validation:** `express-openapi-validator` validates every request against the contract and rejects invalid ones with `400`. Outside production it also validates responses, so the server cannot silently drift from the contract. Rules that JSON Schema expresses poorly (such as "text is required for scores of 1 to 3, and must contain more than whitespace") are validated in server code.
- **Changing the API:** update `openapi.yaml` first, lint it, regenerate types, then change server and client code.

## 7. Error Handling

Errors use **Problem JSON** ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)) with the media type `application/problem+json`:

```json
{
  "title": "Bad Request",
  "status": 400,
  "detail": "request/body/score must be <= 11"
}
```

- The **HTTP status code** is authoritative; `status` in the body is an advisory copy, as RFC 9457 defines.
- `title` is the standard reason phrase for the status code. `type` is omitted, which RFC 9457 defines as `about:blank` (no problem type beyond the status code).
- `detail` explains this occurrence for a client developer. For `5xx` errors it is generic, so internal details are never exposed.

Status codes used:

- `400 Bad Request`: malformed JSON or data that violates the contract or validation rules, including a request body that refers to a resource that does not exist (such as an unknown `restaurant_id`)
- `404 Not Found`: unknown path, or the requested resource does not exist
- `405 Method Not Allowed`: known path, unsupported method
- `500 Internal Server Error`: unexpected server error
- `501 Not Implemented`: operation defined in the contract but not yet implemented (development only)

The frontend should display useful messages without exposing internal server details.

## 8. Testing Strategy

### Unit tests

- Score summary: mean, lower median for even counts, and an 11-entry distribution whose counts add up to the review count
- Ranking groups, tie-breaking and the `limit` cut-off
- Text normalization and matching (SPEC FR-7 examples)
- Score validation
- Review input validation, including the text requirement for scores of 1 to 3

### Integration tests

- Dish and restaurant search against SQLite
- Retrieving ranked offerings
- Submitting and persisting a review, for an existing offering and for a new one
- No offering is left behind when review creation fails
- Adding a restaurant, and receiving the existing restaurant for a duplicate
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

**Decision:** Calculate score summaries (review count, mean, median and distribution) when retrieving offerings.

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
- **No pagination yet.** Lists that can grow are bounded by `limit` instead (ADR-011). The `{ "items": [...] }` wrapper allows pagination to be added later without a breaking change.
- **Reduced API metadata.** The contact information has no `email`, since the API is not published to an API portal or supported by a team mailbox.

### ADR-007: Reviews target a dish at a restaurant

**Decision:** Submit reviews with `POST /dishes/{dish_id}/reviews` and a required `restaurant_id` in the body. If the restaurant does not yet offer the dish, the server creates the offering and the review in one transaction.

**Rationale:** Users think of a review as "this dish at this restaurant". An offering is the pairing of the two, so it is created when that pairing is first reviewed. One call keeps the operation atomic, and the client never has to manage half-finished states.

**Alternatives considered:** Keeping `POST /offerings/{offering_id}/reviews` and adding `POST /offerings` was rejected: reviewing a new pairing would take two calls, and a failure between them would leave an offering with no review.

### ADR-008: Get-or-create restaurants with normalized matching

**Decision:** `POST /restaurants` returns an existing restaurant (`200`) when its name and address match under the text matching rules (SPEC FR-7), and creates one (`201`) otherwise. The same normalization is used for all search.

**Rationale:** Anonymous users will try to add restaurants that already exist. Detecting duplicates on the server, using name and address as a secondary key, keeps one listing per restaurant without making the client handle a conflict. This is the secondary-key pattern for idempotent POST in the Zalando guidelines. The different status codes let the client tell the user that an existing restaurant was found.

**Alternatives considered:** `409 Conflict` was rejected because a duplicate is an expected outcome rather than a client error. `303 See Other` was rejected because browsers follow it automatically, which is awkward for `fetch`-based clients. Matching on name alone was rejected because it would merge branches of a chain.

**Limitations:** Address abbreviations ("Kantstr." vs "Kantstraße") are not recognized. Search in the client is the first defense against duplicates. Concurrent requests for the same new restaurant must not both create it; the backend must enforce uniqueness of the normalized name and address in the database, not only in application code.

### ADR-009: React Router for client routing

**Decision:** Use [React Router](https://reactrouter.com/) in declarative mode (`BrowserRouter`, `Routes`, `Route`) to map the URLs in [`UI.md`](UI.md) §2 to page components. Pages keep loading their own data through `client/src/api/`, as they do today.

**Rationale:** The client has several screens that need their own URLs so that Back, Forward, reload and shared links work. React Router is the standard routing library for React applications without a full-stack framework, and it uses the browser History API, so URLs are ordinary paths (`/dishes/1`) rather than hash fragments.

**Alternatives considered:** A hand-written router on the History API was rejected: it is small at first, but route parameters, links, Back handling and "not found" routes add up to reimplementing a well-tested library. React Router's data mode (route loaders and actions) was rejected for now: it would move data fetching out of the components and change the existing loading-state pattern, which is more than the MVP needs. Framework mode (React Router as a full-stack framework) would replace the Vite and Express setup (ADR-004).

**Consequences:** Every client path must serve `index.html` so the router can handle it. The Vite development server does this by default. Any production hosting must do the same, for example by having Express return `index.html` for non-API paths.

### ADR-010: Median-based scores with a published distribution

**Decision:** Scores are whole numbers from 1 to 11. Each offering's headline score is the median, using the lower of the two middle scores for an even count. The API also returns the unrounded mean, the review count and the full distribution of scores. Offerings with fewer than 3 reviews are listed after ranked offerings rather than ranked among them.

**Rationale:**

- A whole-number median does not claim more precision than a handful of reviews supports, and a single outlying review (for example a grudge score about service) barely moves it.
- The mean is still useful to break ties between equal medians.
- The distribution lets clients show the spread of opinion: a consistent 8 looks different from a divisive one.
- The minimum of 3 reviews stops a single enthusiastic review from topping the rankings.

**Alternatives considered:**

- *Mean rounded to one decimal place* (the previous design) was rejected because it implies false precision and is sensitive to outliers.
- *A standard deviation* was rejected as the measure of spread: scores are bounded, often skewed or bimodal, and too few to estimate it reliably. The distribution shows the same information without assuming a shape.
- *A Bayesian average*, which shrinks small samples toward the overall mean, was considered for the small-sample problem. It was rejected for now as harder to explain than a minimum review count.

### ADR-011: Short, curated lists in server-defined order

**Decision:** The API returns short lists. Where order carries meaning, the server applies a documented rule: ranking for offerings, name for dish and restaurant searches, newest first for reviews. Lists that can grow take a `limit` parameter (default 10, maximum 50). Clients cannot choose a sort order.

**Rationale:**

- The product shows the *best* offerings, so returning more than a few is rarely useful.
- Cutting a list to the best N requires ranking it, so ranking belongs on the server. Every client then gets the same, documented judgement rather than reimplementing it.
- Not offering arbitrary sorting (such as "most reviewed") keeps the API focused on the product's idea of "best".
- Restaurant search, which could match many entries, stays bounded; users type more to narrow it.

**Alternatives considered:**

- *Unordered lists ranked by the client* were rejected because they cannot be combined with a limit, and they duplicate the ranking in every client.
- *A client-chosen `sort` parameter with pagination* was rejected for now. Pagination (with a cursor, as Zalando recommends) can be added later without breaking clients, starting with reviews, which is the list most likely to grow.
