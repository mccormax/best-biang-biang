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
│   │   ├── types/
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
│   │   └── index.ts
│   ├── tests/
│   └── package.json
├── docs/
│   ├── SPEC.md
│   └── ARCHITECTURE.md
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

All endpoints are prefixed with `/api`.

### GET /dishes

Search for dishes.

Query parameters:

- `q`: optional partial dish name

Response:

```json
[
  {
    "id": 1,
    "name": "Biang Biang Noodles",
    "description": "Hand-pulled wide noodles"
  }
]
```

### GET /dishes/:id/offerings

Retrieve ranked offerings for a dish.

Response:

```json
[
  {
    "id": 1,
    "restaurant": {
      "id": 1,
      "name": "Example Restaurant",
      "address": "Berlin"
    },
    "averageScore": 8.7,
    "reviewCount": 12
  }
]
```

Offerings without reviews have `averageScore: null` and appear after rated offerings.

### GET /offerings/:id

Retrieve an offering and its reviews.

Response:

```json
{
  "id": 1,
  "dish": {
    "id": 1,
    "name": "Biang Biang Noodles"
  },
  "restaurant": {
    "id": 1,
    "name": "Example Restaurant",
    "address": "Berlin"
  },
  "averageScore": 8.7,
  "reviewCount": 12,
  "reviews": []
}
```

### POST /offerings/:id/reviews

Submit a review.

Request:

```json
{
  "score": 8.5,
  "text": "Excellent texture and depth of flavor."
}
```

Response: the created review, including its generated ID and timestamp.

## 7. Error Handling

Errors use a consistent JSON structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Score must be between 0 and 10."
  }
}
```

Initial error codes:

- `VALIDATION_ERROR`: invalid request data
- `NOT_FOUND`: requested resource does not exist
- `INTERNAL_ERROR`: unexpected server error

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

### Frontend tests

- Search interaction
- Rendering ranked offerings
- Review submission and error states

Tests should use an isolated test database rather than the development database.

## 9. Development Workflow

- Vite runs the frontend development server.
- Express runs the backend API.
- Vite proxies `/api` requests to Express.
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
