# Best Biang Bang — Product Specification

**Version:** 0.3  
**Status:** MVP specification

## 1. Overview

Best Biang Bang is a dish-first food discovery service. It helps people find the best version of a particular dish rather than relying on general restaurant ratings.

The initial prototype focuses on Berlin and a small, seeded dataset.

### Product hypothesis

Restaurant-level ratings are too coarse to help people find the best version of a particular dish. A community of knowledgeable diners can produce more useful, dish-specific recommendations.

### Target user

Someone who cares about food quality and wants to discover the best version of a particular dish in their city.

## 2. MVP User Journey

1. A user searches for a dish, such as biang biang noodles.
2. The application displays the best restaurants serving that dish, ranked by their scores for it.
3. The user selects a restaurant to view its dish listing and reviews.
4. The user reviews the dish at a restaurant: they choose the restaurant, either from the listing or by finding or adding it, and submit a score from 1 to 11 and an optional written review.
5. The application updates the displayed rating and ranking.

## 3. Functional Requirements

### FR-1: Dish Search

- Users can search for dishes by name.
- Search supports partial matches and follows the text matching rules (FR-7).
- Results display the dish name and a brief description when available.
- Selecting a dish displays its restaurant offerings.
- Dishes come from the seed data and are read-only: users cannot create, edit or delete dishes in the MVP.

### FR-2: Dish Rankings

Each offering's score summary is computed from its reviews:

- **Review count:** the number of reviews.
- **Median score:** the headline score. With an even number of reviews, it is the lower of the two middle scores, so it is always a whole number. For example, scores 7, 8, 9, 10 have a median of 8.
- **Mean score:** the unrounded mean. It breaks ties between equal medians; it is not the headline score.
- **Score distribution:** the number of reviews for each score from 1 to 11.
- **Biáng biáng count:** the number of reviews scoring 11.

Offerings for a dish are listed in three groups:

1. **Ranked:** offerings with at least 3 reviews.
2. **Not enough reviews yet:** offerings with 1 or 2 reviews.
3. **Unrated:** offerings with no reviews.

- Within the first two groups, offerings are ordered by median score, then mean score, then review count (each highest first), then restaurant name alphabetically. Unrated offerings are ordered by restaurant name.
- Only offerings in the ranked group have a rank number.
- The list shows the best offerings, up to 10 by default.
- Each offering displays its restaurant name, median score, number of reviews and biáng biáng count.
- Rankings are based on the dish offering, not the restaurant's overall reputation.

### FR-3: Offering Details

- Users can view a restaurant's dish offering.
- The detail view displays the restaurant name, dish name, median score, review count, biáng biáng count, score distribution, and individual reviews.
- Restaurant address and dish description are displayed when available.

### FR-4: Submit a Review

- A review is for a dish at a restaurant. The restaurant is required.
- If the restaurant is not yet listed, the user adds it first (FR-6).
- If the restaurant does not yet offer the dish, submitting the review creates the offering. Creating the offering and the review succeeds or fails as a whole.
- A review rates the dish only, not service, price or waiting time. The review flow says so.
- Scores are whole numbers from 1 to 11, inclusive. 1 to 10 is the scale; 11, "biáng biáng", is beyond it.
- Written reviews are optional, except for scores of 1 to 3, which require text saying what was wrong with the dish.
- The application validates input on the server.
- A successful submission updates the offering's score summary.

Authentication is not required for the MVP.

### FR-5: Seed Data

- The application includes a small, realistic Berlin dataset.
- Seed data includes dishes, restaurants, dish offerings, and a selection of reviews.
- The seed process resets the database to the seed dataset. Data added through the application, such as reviews and restaurants, is discarded.

### FR-6: Find and Add Restaurants

- Users can search for restaurants by name. Search supports partial matches and follows the text matching rules (FR-7). Results are limited (10 by default); users narrow them by typing more.
- Users can add a restaurant by giving its name and address. Both are required.
- If the name and address match an existing restaurant under the text matching rules, no new restaurant is created and the existing restaurant is returned instead. The user is told that an existing restaurant was found.
- Restaurants with the same name but different addresses are different restaurants (for example, branches of a chain).
- Users cannot edit or delete restaurants in the MVP.

### FR-7: Text Matching Rules

Search and duplicate detection compare text after normalizing it:

- Letter case is ignored.
- Accents and other diacritics are ignored.
- "ß" is treated as "ss".
- Punctuation and whitespace are ignored.

| Text | Normalized |
| --- | --- |
| `Xi'an Taste` | `xiantaste` |
| `Döner Kebab` | `donerkebab` |
| `Brücken-Imbiss` | `bruckenimbiss` |
| `Kantstraße 88` | `kantstrasse88` |

- **Search** matches when the normalized query occurs anywhere in the normalized name. A query that normalizes to empty text matches everything.
- **Duplicate detection** matches when both the normalized name and the normalized address are equal.

Known limitation: abbreviations are not recognized, so "Kantstr. 88" does not match "Kantstraße 88". Users should find an existing restaurant through search before adding one.

## 4. Data Model

### Dish

- `id`: unique identifier
- `name`: dish name
- `description`: optional description

### Restaurant

- `id`: unique identifier
- `name`: restaurant name
- `address`: address; optional for seed data, required when a user adds a restaurant

### DishOffering

- `id`: unique identifier
- `dish_id`: reference to Dish
- `restaurant_id`: reference to Restaurant

A dish offering represents a particular dish served at a particular restaurant. Ratings belong to this entity. An offering is created by the seed data or by the first review of that dish at that restaurant.

### Review

- `id`: unique identifier
- `dish_offering_id`: reference to DishOffering
- `score`: whole number from 1 to 11
- `text`: written review; optional, except required for scores of 1 to 3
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
- [ ] A user can search for a seeded dish, ignoring case, accents and punctuation.
- [ ] Search results display the corresponding restaurant offerings.
- [ ] Offerings are correctly ranked by median score, then mean score, then review count, then restaurant name.
- [ ] Offerings with fewer than 3 reviews are listed after ranked offerings, and unrated offerings last.
- [ ] Offering lists and restaurant search results are limited to the requested number of entries.
- [ ] A user can view an offering's reviews and score distribution.
- [ ] A user can find an existing restaurant by name.
- [ ] A user can add a restaurant, and adding a duplicate returns the existing restaurant.
- [ ] A valid review can be submitted and persisted, including for a dish the restaurant was not yet listed as offering.
- [ ] Invalid scores, low scores without text, unknown restaurants and malformed requests are rejected.
- [ ] Ratings and rankings update after a successful review.
- [ ] Automated tests cover the score summary, ranking, text matching and validation behavior.

## 7. Out of Scope

- User accounts and authentication
- Followers and social features
- Reviewer reputation or weighting
- AI-generated review summaries
- Maps and geographical heat maps
- External restaurant APIs
- Image uploads
- Restaurant owner management
- Creating, editing or deleting dishes
- Editing or deleting restaurants and reviews
- Address verification or normalization beyond the text matching rules
- Production deployment and scalability work

## 8. Future Possibilities

These are ideas for later exploration, not MVP commitments:

- Reviewer credibility based on comparative experience
- AI-generated summaries of reviews and dish variants
- Geographical discovery and heat maps
- User profiles and followers
- Dish variants and regional styles
- Restaurant and dish data sourced from external providers
- Dish characteristics in reviews, such as texture or heat
- A consistency indicator ("consistent" or "divisive") derived from the score distribution, once real data shows what thresholds are meaningful
- Checking that review text is about the dish rather than service, for example with AI
- Paging through longer lists, and reviews in particular
