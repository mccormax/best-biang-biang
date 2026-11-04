# Best Biang Bang — Product Specification

**Version:** 0.1  
**Status:** Initial MVP specification

## 1. Overview

Best Biang Bang is a dish-first food discovery service. It helps people find the best version of a particular dish rather than relying on general restaurant ratings.

The initial prototype focuses on Berlin and a small, seeded dataset.

### Product hypothesis

Restaurant-level ratings are too coarse to help people find the best version of a particular dish. A community of knowledgeable diners can produce more useful, dish-specific recommendations.

### Target user

Someone who cares about food quality and wants to discover the best version of a particular dish in their city.

## 2. MVP User Journey

1. A user searches for a dish, such as biang biang noodles.
2. The application displays restaurants serving that dish, ranked by its average rating.
3. The user selects a restaurant to view its dish listing and reviews.
4. The user submits a score from 0 to 10 and an optional written review.
5. The application updates the displayed rating and ranking.

## 3. Functional Requirements

### FR-1: Dish Search

- Users can search for dishes by name.
- Search is case-insensitive and supports partial matches.
- Results display the dish name and a brief description when available.
- Selecting a dish displays its restaurant offerings.

### FR-2: Dish Rankings

- Offerings are ranked by their average dish-specific rating, highest first.
- Each offering displays its restaurant name, dish name, average score, and number of reviews.
- Offerings without reviews appear after rated offerings.
- Ties are broken by review count, then restaurant name alphabetically.
- Rankings are based on the dish offering, not the restaurant's overall reputation.

### FR-3: Offering Details

- Users can view a restaurant's dish offering.
- The detail view displays the restaurant name, dish name, average rating, review count, and individual reviews.
- Restaurant address and dish description are displayed when available.

### FR-4: Submit a Review

- Users can submit a score from 0 to 10, inclusive.
- Scores may use one decimal place.
- Written reviews are optional.
- The application validates input on the server.
- A successful submission updates the offering's average rating and review count.

Authentication is not required for the MVP.

### FR-5: Seed Data

- The application includes a small, realistic Berlin dataset.
- Seed data includes dishes, restaurants, dish offerings, and a selection of reviews.
- The seed process can be run repeatedly without creating duplicate records.

## 4. Data Model

### Dish

- `id`: unique identifier
- `name`: dish name
- `description`: optional description

### Restaurant

- `id`: unique identifier
- `name`: restaurant name
- `address`: optional address

### DishOffering

- `id`: unique identifier
- `dish_id`: reference to Dish
- `restaurant_id`: reference to Restaurant

A dish offering represents a particular dish served at a particular restaurant. Ratings belong to this entity.

### Review

- `id`: unique identifier
- `dish_offering_id`: reference to DishOffering
- `score`: numeric value from 0 to 10, with at most one decimal place
- `text`: optional written review
- `created_at`: timestamp

## 5. Nonfunctional Requirements

- The application runs locally using documented commands.
- The frontend and backend use TypeScript.
- The database persists between application restarts.
- API errors use a consistent, structured JSON format.
- Input validation occurs on the server.
- Core business logic has automated tests.
- The application does not depend on external APIs.

## 6. Acceptance Criteria

The MVP is complete when:

- [ ] The application starts locally using documented instructions.
- [ ] A user can search for a seeded dish.
- [ ] Search results display the corresponding restaurant offerings.
- [ ] Offerings are correctly ranked by average rating.
- [ ] Unrated offerings are displayed after rated offerings.
- [ ] A user can view an offering's reviews.
- [ ] A valid review can be submitted and persisted.
- [ ] Invalid scores and malformed requests are rejected.
- [ ] Ratings and rankings update after a successful review.
- [ ] Automated tests cover the core ranking and validation behavior.

## 7. Out of Scope

- User accounts and authentication
- Followers and social features
- Reviewer reputation or weighting
- AI-generated review summaries
- Maps and geographical heat maps
- External restaurant APIs
- Image uploads
- Restaurant owner management
- Production deployment and scalability work

## 8. Future Possibilities

These are ideas for later exploration, not MVP commitments:

- Reviewer credibility based on comparative experience
- AI-generated summaries of reviews and dish variants
- Geographical discovery and heat maps
- User profiles and followers
- Dish variants and regional styles
- Restaurant and dish data sourced from external providers
