# Best Biang Bang — UI Design

**Version:** 0.1  
**Status:** Approved

This document defines the screens, navigation, flows, states and display rules of the web client. It implements the user journey and requirements in [`SPEC.md`](SPEC.md) using the API in [`openapi.yaml`](openapi.yaml). How URLs are mapped to screens is an architectural decision (ARCHITECTURE ADR-009).

It is authoritative for **behavior**: which screens exist, what each shows, how users move between them, and how each state is handled. **Visual styling** (colors, spacing, typography) is not specified here. The existing search UI sets the look and feel, and new screens follow it.

## 1. Principles

- **Dish first.** Every screen is about a dish, or a dish at a restaurant.
- **One task per screen.** Searching, comparing, reading reviews and writing a review are separate screens. Choosing a restaurant to review is a short step in a dialog.
- **Browser navigation works.** Each screen has its own URL, so Back, Forward, reload and shared links behave as expected.
- **Never lose user input.** A failed request keeps everything the user has typed.
- **Accessible by default.** Visible labels on form fields, full keyboard operation, the WAI-ARIA combobox pattern for search-as-you-type (as in the existing dish search), and the native modal `<dialog>` element for dialogs.
- **Works at phone width.** A single-column layout that also works on desktop.

## 2. Screens and Navigation

| Screen | URL | Purpose |
| --- | --- | --- |
| S1 Home | `/` | Search for a dish |
| S2 Dish rankings | `/dishes/{dish_id}` | Restaurants serving the dish, ranked |
| S3 Offering details | `/offerings/{offering_id}` | One dish at one restaurant, with its reviews |
| S4 Write a review | `/dishes/{dish_id}/restaurants/{restaurant_id}/review` | Review the dish at the restaurant |

| Dialog | Opened from | Purpose |
| --- | --- | --- |
| D1 Choose a restaurant | S2 | Find or add the restaurant to review; no URL of its own |

```text
            choose dish                  choose restaurant row
  S1 Home ─────────────▶ S2 Dish rankings ─────────────────────▶ S3 Offering details
     ▲                      │      ▲                                   │
     │ title link           │      │ after submit                      │ "Write a review"
     └──────────────────────┤      │ (offering highlighted)            │
                            │      │                                   ▼
                "Review this dish" └─────────────────────────────── S4 Write a review
                            │                                          ▲
                            ▼                                          │
                  D1 Choose a restaurant ───── restaurant chosen ──────┘
```

- S4 always has a restaurant: it is reached from S3 (that offering's restaurant) or from D1 (the chosen restaurant). It looks and behaves the same either way.
- The site title links to S1 from every screen.
- The dish search box is shown on S1 and S2, so the user can switch dishes directly from the rankings.
- Unknown URLs, and dishes, offerings or restaurants that do not exist, show a "Not found" message with a link to S1.

**Data for each screen** (the client loads the full dish list once, ARCHITECTURE §3):

| Screen | Data |
| --- | --- |
| S1 | `GET /dishes` |
| S2 | dish from the dish list; `GET /dishes/{dish_id}/offerings` |
| S3 | `GET /offerings/{offering_id}` |
| S4 | dish from the dish list; `GET /restaurants/{restaurant_id}` |
| D1 | `GET /restaurants?q=`; `POST /restaurants` |

## 3. Screens

### S1 Home

As currently implemented: a centered title, tagline and dish search box. Choosing a dish navigates to S2.

### S2 Dish rankings

As currently implemented, with these additions:

- Each ranked row is a link to that offering's S3.
- A **Review this dish** button below the dish heading opens D1.
- The empty state ("No restaurants serve {dish} yet.") also offers **Review this dish**, since reviewing is how a new offering appears.
- After a review is submitted from S4, S2 shows the confirmation "Thanks — your review was added." and highlights the reviewed restaurant's row.

```text
┌──────────────────────────────────────────────────────┐
│ Best Biang Bang        [ 🔍 Biang Biang Noodles    ] │
├──────────────────────────────────────────────────────┤
│ Biang Biang Noodles                                  │
│ Wide hand-pulled Shaanxi noodles with chili oil, …   │
│ [ Review this dish ]                                 │
│                                                      │
│  1  Spree Hand-Pull Kitchen             8.9/10   ›   │
│     Kantstraße 88, 10627 Berlin       14 reviews     │
│  2  Red Lantern Noodle Bar              8.4/10   ›   │
│     Oranienstraße 12, 10999 Berlin    21 reviews     │
│  …                                                   │
│  –  Wedding Pho Corner          No reviews yet   ›   │
└──────────────────────────────────────────────────────┘
```

### D1 Choose a restaurant

A modal dialog over S2 for choosing the restaurant to review.

```text
┌───────────────────────────────────────────────┐
│ Which restaurant?                         ✕   │
│                                               │
│ [ 🔍 xian                                  ]  │
│   ┌───────────────────────────────────────┐   │
│   │ Xi'an Taste — Kantstraße 12, Berlin   │   │
│   │ + Add “xian” as a new restaurant      │   │
│   └───────────────────────────────────────┘   │
└───────────────────────────────────────────────┘
```

**Search**

- The search box has focus when the dialog opens and follows the same combobox pattern as dish search.
- Results come from `GET /restaurants?q=`, requested after the user pauses typing (about 250 ms). Each option shows the name and address.
- Once the user has typed something, the last option is always **Add “{query}” as a new restaurant**.
- Choosing a restaurant closes the dialog and navigates to S4 for that restaurant.

**Adding a restaurant**

Choosing **Add** replaces the search with a short form:

```text
┌───────────────────────────────────────────────┐
│ Add a restaurant                          ✕   │
│                                               │
│ Name                                          │
│ [ Xian                                     ]  │
│ Address                                       │
│ [                                          ]  │
│                                               │
│ [ Add restaurant ]   Back to search           │
└───────────────────────────────────────────────┘
```

- **Name** is required and pre-filled with the search text. **Address** is required.
- **Add restaurant** calls `POST /restaurants`.
  - On `201`, navigates to S4 for the new restaurant.
  - On `200`, shows "This restaurant is already listed: {name}, {address}." with **Review this restaurant** (navigates to S4) and **Back to search**. The user sees which restaurant they matched before going on.
- **Back to search** returns to the search with the previous text.

**Closing**

- The ✕ button, Escape, or clicking outside the dialog closes it without choosing a restaurant. Focus returns to **Review this dish**.
- While the dialog is open, the page behind it cannot be used, and keyboard focus stays inside the dialog.
- The dialog has no URL. Reloading the page closes it.

### S3 Offering details

Shows the restaurant name and address, the dish name (linking to S2), average score, review count, and reviews newest first.

```text
┌──────────────────────────────────────────────────────┐
│ Best Biang Bang                                      │
├──────────────────────────────────────────────────────┤
│ ‹ Biang Biang Noodles                                │
│                                                      │
│ Spree Hand-Pull Kitchen                              │
│ Kantstraße 88, 10627 Berlin                          │
│                                                      │
│ 8.9/10 · 14 reviews            [ Write a review ]    │
│ ──────────────────────────────────────────────────── │
│ 9.5   12 Nov 2026                                    │
│ Excellent texture and depth of flavor.               │
│ ──────────────────────────────────────────────────── │
│ 8.0   3 Nov 2026                                     │
└──────────────────────────────────────────────────────┘
```

- **Write a review** navigates to S4 for this dish and restaurant.
- A review without text shows only its score and date.
- An offering without reviews shows "No reviews yet. Be the first to review it." next to **Write a review**.

### S4 Write a review

A form for the dish and restaurant named in the URL. It looks and behaves the same whether it was opened from S3 or from D1.

```text
┌──────────────────────────────────────────────────────┐
│ Best Biang Bang                                      │
├──────────────────────────────────────────────────────┤
│ ‹ Biang Biang Noodles                                │
│ Review Biang Biang Noodles                           │
│ at Xi'an Taste, Kantstraße 12, 10623 Berlin          │
│                                                      │
│ Score (0–10)                                         │
│ [ 8.5 ]                                              │
│                                                      │
│ Your review (optional)                               │
│ [                                               ]    │
│ [                                               ]    │
│                                          0 / 2000    │
│                                                      │
│ [ Submit review ]   Cancel                           │
└──────────────────────────────────────────────────────┘
```

- **The heading** names the dish and restaurant. The restaurant cannot be changed here; to review a different restaurant, the user goes back.
- **Score** is a number field accepting 0 to 10 with at most one decimal place (for example 7, 8.5 or 10). It is empty initially and is required.
- **Your review** is an optional multi-line field, limited to 2000 characters, with a live character count.
- **Submit review** checks the form first (§4), then calls `POST /dishes/{dish_id}/reviews` with the restaurant's id.
  - On success, navigates to S2 for the dish with the confirmation and highlighted row (S2 above). The refreshed rankings include the new review, and a new offering if the review created one.
- **Cancel** returns to the previous screen without submitting. If the user has entered anything, they are asked to confirm first.

## 4. States and Errors

### Loading

- Lists and details show a short status message ("Loading restaurants…"), as on S2 today.
- While a request from a button is in progress, the button is disabled and its label changes ("Submitting…", "Adding…"). Repeated clicks do nothing.

### Empty

- S1: "No dishes match “{query}”."
- S2: "No restaurants serve {dish} yet." plus **Review this dish**.
- S3: "No reviews yet. Be the first to review it."
- D1: no matches shows only the **Add “{query}”** option.

### Validation

The client checks input before sending it, so users get immediate feedback. The server still validates everything (SPEC §5).

- Errors are shown under the field they concern, and focus moves to the first field with an error.
- Messages:
  - S4: "Enter a score.", "Score must be between 0 and 10.", "Use at most one decimal place."
  - D1: "Enter the restaurant's name.", "Enter the restaurant's address."
- Text fields cannot exceed their maximum length.

### Request failures

User input is always kept, and the message appears above the form, list or dialog content.

| Response | Message |
| --- | --- |
| `400` | "Couldn't save. Please check your input and try again." |
| `404` (dish, offering or restaurant) | "This page doesn't exist." with a link to S1 |
| `5xx`, network failure | "Something went wrong. Please try again." |

Server `detail` text is written for developers and is not shown to users (ARCHITECTURE §7).

## 5. Display Rules

- **Scores** always show one decimal place, followed by "/10" where space allows: `8.0/10`, never `8`.
- **Unrated offerings** show "–" instead of a rank and "No reviews yet" instead of a score.
- **Ranks** are the row's position in the API's order, counting rated offerings only.
- **Review counts** are pluralized: "1 review", "14 reviews".
- **Dates** show the local date of `created_at` in the form `12 Nov 2026`.
- **Optional fields** (dish description, restaurant address, review text) are omitted when absent, with no placeholder.
- **Search matches** are highlighted in result names, as dish search does today.

## 6. Out of Scope

- Editing or deleting reviews and restaurants
- Sorting or filtering the rankings
- Dark mode, themes and localization (the UI is in English)
- Images and maps
