# Best Biang Bang — UI Design

**Version:** 0.3  
**Status:** Approved

This document defines the screens, navigation, flows, states and display rules of the web client. It implements the user journey and requirements in [`SPEC.md`](SPEC.md) using the API in [`openapi.yaml`](openapi.yaml). How URLs are mapped to screens is an architectural decision (ARCHITECTURE ADR-009).

It is authoritative for **behavior**: which screens exist, what each shows, how users move between them, and how each state is handled. **Visual styling** (colors, spacing, typography) is not specified here. The existing UI sets the look and feel, and new screens follow it.

## 1. Principles

- **Phone first.** Most reviews will be written on a phone, often at the table. Every screen is designed for a phone and then adapted to wider screens. It is one responsive web app, not separate native apps.
- **Dish first.** Every screen is about a dish, or a dish at a restaurant. Reviews rate the dish only, and the review flow says so.
- **Rating is fun.** Scoring a dish should feel like a small reward, especially a great dish: a slider that reacts as it moves, playful labels, and a burst of the biáng character when the score is set.
- **One task per screen.** Searching, comparing, reading reviews and writing a review are separate screens. Choosing a restaurant to review is a short step in a dialog.
- **Browser navigation works.** Each screen and review step has its own URL, so Back (including the phone's back gesture), Forward, reload and shared links behave as expected.
- **Never lose user input.** A failed request keeps everything the user has entered.
- **Accessible by default.**
  - Visible labels on form fields, and full keyboard operation.
  - The WAI-ARIA combobox pattern for search-as-you-type, and the native modal `<dialog>` element for dialogs.
  - Touch targets at least 44 × 44 CSS pixels.
  - Nothing depends on hover, which phones do not have.
  - Animations respect the `prefers-reduced-motion` setting (§5).

## 2. Screens and Navigation

| Screen | URL | Purpose |
| --- | --- | --- |
| S1 Home | `/` | Search for a dish |
| S2 Dish rankings | `/dishes/{dish_id}` | The best restaurants for the dish, ranked |
| S3 Offering details | `/offerings/{offering_id}` | One dish at one restaurant: score distribution and reviews |
| S4 Review: score | `/dishes/{dish_id}/restaurants/{restaurant_id}/review` | Choose a score with the slider |
| S5 Review: details | `/dishes/{dish_id}/restaurants/{restaurant_id}/review/details?score={score}` | Add a comment and submit |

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
                "Review this dish" │                             S4 Review: score
                            │      │                                   ▲  │ score set
                            ▼      │                restaurant chosen  │  ▼
                  D1 Choose a restaurant ──────────────────────────────┘ S5 Review: details
                                   ▲                                       │
                                   └────────────── submit ─────────────────┘
```

- S4 always has a restaurant: it is reached from S3 (that offering's restaurant) or from D1 (the chosen restaurant). It looks and behaves the same either way.
- S5 carries the chosen score in its URL, so reloading it keeps the score. If S5 is opened without a valid score (1 to 11), it shows S4 instead.
- The site title links to S1 from every screen.
- The dish search box is shown on S1 and S2, so the user can switch dishes directly from the rankings.
- Unknown URLs, and dishes, offerings or restaurants that do not exist, show a "Not found" message with a link to S1.

**Data for each screen** (the client loads the full dish list once, ARCHITECTURE §3):

| Screen | Data |
| --- | --- |
| S1 | `GET /dishes` |
| S2 | dish from the dish list; `GET /dishes/{dish_id}/offerings` (default limit) |
| S3 | `GET /offerings/{offering_id}` |
| S4, S5 | dish from the dish list; `GET /restaurants/{restaurant_id}`. S5 submits `POST /dishes/{dish_id}/reviews` |
| D1 | `GET /restaurants?q=` (default limit); `POST /restaurants` |

The client shows lists in the order the API returns them and does not re-sort them (ARCHITECTURE ADR-011).

## 3. Screens

### S1 Home

As currently implemented: a centered title, tagline and dish search box. Choosing a dish navigates to S2. The biáng character (§6) appears as the brand mark next to the title.

### S2 Dish rankings

The best offerings for the dish, in the order the API returns them, split into two sections:

- **Ranked:** offerings with at least 3 reviews, each with a rank number.
- **Not enough reviews yet:** a section heading, then offerings with 1 or 2 reviews and offerings with none, without rank numbers. Their scores are shown in a muted style, and each row invites a review: "Be one of the first to review it."

Each row links to that offering's S3 and shows:

- the restaurant name and address, with a biáng biáng badge next to the name when the count is above 0 (§6);
- the median score, large, with the review count beneath it.

Also on S2:

- A **Review this dish** button below the dish heading opens D1.
- A short note below the list explains the scores: "Scores run from 1 to 10, and 11 is biáng biáng: beyond the scale. We show the median score."
- The empty state ("No restaurants serve {dish} yet.") also offers **Review this dish**, since reviewing is how a new offering appears.
- After a review is submitted, S2 shows the confirmation "Bang! Review added." and highlights the reviewed restaurant's row.

```text
┌────────────────────────────────────┐
│ 𰻞 Best Biang Bang                  │
│ [ 🔍 Biang Biang Noodles         ] │
├────────────────────────────────────┤
│ Biang Biang Noodles                │
│ Wide hand-pulled Shaanxi noodles…  │
│ [ Review this dish ]               │
│                                    │
│ 1  Spree Hand-Pull Kitchen     9 › │
│    [𰻞𰻞 ×4]                         │
│    Kantstraße 88        14 reviews │
│ 2  Red Lantern Noodle Bar      8 › │
│    Oranienstraße 12     21 reviews │
│ …                                  │
│                                    │
│ Not enough reviews yet             │
│    Silk Road Canteen           8 › │
│    Torstraße 130          2 reviews│
│    Wedding Pho Corner            › │
│    Müllerstraße 147  No reviews yet│
└────────────────────────────────────┘
```

### D1 Choose a restaurant

A modal dialog over S2 for choosing the restaurant to review.

```text
┌──────────────────────────────────┐
│ Which restaurant?            ✕   │
│                                  │
│ [ 🔍 xian                     ]  │
│   ┌──────────────────────────┐   │
│   │ Xi'an Taste              │   │
│   │ Kantstraße 12, Berlin    │   │
│   │ + Add “xian” as a new    │   │
│   │   restaurant             │   │
│   └──────────────────────────┘   │
└──────────────────────────────────┘
```

**Search**

- The search box has focus when the dialog opens and follows the same combobox pattern as dish search.
- Results come from `GET /restaurants?q=`, requested after the user pauses typing (about 250 ms). Each option shows the name and address. If there are many matches, only the first few are shown; typing more narrows them.
- Once the user has typed something, the last option is always **Add “{query}” as a new restaurant**.
- Choosing a restaurant closes the dialog and navigates to S4 for that restaurant.

**Adding a restaurant**

Choosing **Add** replaces the search with a short form:

```text
┌──────────────────────────────────┐
│ Add a restaurant             ✕   │
│                                  │
│ Name                             │
│ [ Xian                        ]  │
│ Address                          │
│ [                             ]  │
│                                  │
│ [ Add restaurant ]               │
│ Back to search                   │
└──────────────────────────────────┘
```

- **Name** is required and pre-filled with the search text. **Address** is required.
- **Add restaurant** calls `POST /restaurants`.
  - On `201`, navigates to S4 for the new restaurant.
  - On `200`, shows "This restaurant is already listed: {name}, {address}." with **Review this restaurant** (navigates to S4) and **Back to search**. The user sees which restaurant they matched before going on.
- **Back to search** returns to the search with the previous text.

**Closing**

- The ✕ button, Escape, or tapping outside the dialog closes it without choosing a restaurant. Focus returns to **Review this dish**.
- While the dialog is open, the page behind it cannot be used, and keyboard focus stays inside the dialog.
- The dialog has no URL. Reloading the page closes it.

### S3 Offering details

Shows the restaurant name and address, the dish name (linking to S2), the score summary, and the reviews newest first.

```text
┌────────────────────────────────────┐
│ 𰻞 Best Biang Bang                  │
├────────────────────────────────────┤
│ ‹ Biang Biang Noodles              │
│                                    │
│ Spree Hand-Pull Kitchen            │
│ Kantstraße 88, 10627 Berlin        │
│                                    │
│ 9  Dreaming about it               │
│ 14 reviews · 𰻞𰻞 ×4                │
│                                    │
│                         ▆          │
│                      ▃  █  ▄  ▅    │
│  ▁           ▁    ▂  █  █  █  █    │
│  1  2  3  4  5  6  7  8  9 10 11   │
│                                    │
│ [ Write a review ]                 │
│ ────────────────────────────────── │
│ 11  Biáng biáng!!     12 Nov 2026  │
│ Perfect chew, and the chili oil…   │
│ ────────────────────────────────── │
│ 8   Properly good      3 Nov 2026  │
└────────────────────────────────────┘
```

- **Score summary:** the median score, large, with its label (§6); the review count; the biáng biáng count, when it is above 0.
- **Score distribution:** a histogram with one bar for each score from 1 to 11, including empty bars for scores nobody gave. Every bar is labelled with its score, 11 included; the bar for 11 is highlighted in the accent colour. Screen readers get the same information as a list ("8: 5 reviews").
- An offering without reviews shows "No reviews yet. Be the first to review it." instead of the summary and histogram.
- **Write a review** navigates to S4 for this dish and restaurant.
- **Each review** shows its score with the score's label, its date, and its text when there is any.

### S4 Review: score

Choosing a score with a slider. It looks and behaves the same whether it was opened from S3 or from D1.

```text
┌────────────────────────────────────┐
│ 𰻞 Best Biang Bang                  │
├────────────────────────────────────┤
│ ‹ Biang Biang Noodles              │
│ How was the Biang Biang Noodles?   │
│ at Xi'an Taste, Kantstraße 12      │
│                                    │
│ Just the dish: not the service,    │
│ price or wait.                     │
│                                    │
│               8                    │
│         Properly good              │
│                                    │
│ ████████████████████●───────────   │
│ 1  2  3  4  5  6  7  8  9  10  11  │
│                                    │
│ [ Next ]                           │
│ Cancel                             │
└────────────────────────────────────┘
```

**The slider**

- It runs from 1 to 11 in whole steps and snaps to each step. Its thumb is large enough to drag easily with a thumb.
- **Before the first touch** it shows "Slide to score", and no score is chosen. The thumb rests in the middle in a dimmed style, so the starting position does not suggest a score.
- **As it moves**, the meter fills to the thumb, and the score and its label (§6) update below the heading. Where the device supports it, a light vibration marks each step; this is optional, and iOS Safari does not support it.
- For screen readers, the slider announces the score and its label (for example "8, Properly good").
- Keyboard: the arrow keys move one step; Home and End go to 1 and 11.

**Setting the score**

- **Releasing the slider** sets the score. The biáng burst for that score plays (§5), then S5 opens after about 1.5 seconds. If the user touches the slider again during that time, the move is cancelled and they can adjust.
- **Next** appears once a score is chosen. It plays the burst and opens S5 straight away. This is how keyboard users continue, and anyone can use it to go faster.
- **Cancel** returns to the previous screen. If a score has been chosen, the user is asked to confirm first.

### S5 Review: details

Adding a comment and submitting.

```text
┌────────────────────────────────────┐
│ 𰻞 Best Biang Bang                  │
├────────────────────────────────────┤
│ ‹ Change score                     │
│ Biang Biang Noodles                │
│ at Xi'an Taste, Kantstraße 12      │
│                                    │
│ 8  Properly good                   │
│                                    │
│ Anything to add? (optional)        │
│ [                                ] │
│ [                                ] │
│                          0 / 2000  │
│                                    │
│ [ Submit review ]                  │
│ Cancel                             │
└────────────────────────────────────┘
```

- The chosen score and its label are shown at the top. **Change score** returns to S4 with that score selected.
- **Scores 4 to 11:** the comment is optional, under the prompt "Anything to add? (optional)".
- **Scores 1 to 3:** the comment is required, under the prompt "What was wrong with the dish?". A note below the field reads: "Was it the service, not the dish? We only rate dishes here, so please tell the restaurant directly."
- The comment is limited to 2000 characters, with a live character count.
- **Submit review** checks the form (§4), then calls `POST /dishes/{dish_id}/reviews`.
  - On success, navigates to S2 for the dish with the confirmation and highlighted row (S2 above). The refreshed rankings include the new review, and a new offering if the review created one. Back from S2 does not return to the submitted form.
- **Cancel** returns to the screen the review started from. If a comment has been entered, the user is asked to confirm first.

Later, S5 is where dish characteristics such as texture and heat will be collected (SPEC §8).

## 4. States and Errors

### Loading

- Lists and details show a short status message ("Loading restaurants…").
- While a request from a button is in progress, the button is disabled and its label changes ("Submitting…", "Adding…"). Repeated taps do nothing.

### Empty

- S1: "No dishes match “{query}”."
- S2: "No restaurants serve {dish} yet." plus **Review this dish**.
- S3: "No reviews yet. Be the first to review it."
- D1: no matches shows only the **Add “{query}”** option.

### Validation

The client checks input before sending it, so users get immediate feedback. The server still validates everything (SPEC §5).

- The slider cannot produce an invalid score. **Next** is not available until a score is chosen.
- Errors are shown under the field they concern, and focus moves to the first field with an error.
- Messages:
  - S5, scores 1 to 3: "Tell us what was wrong with the dish."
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

## 5. The Biáng Burst

When a score is set on S4, the biáng character bursts out of the slider. The size of the burst follows the score, so a poor dish is not celebrated:

| Score | Burst |
| --- | --- |
| 1–4 | A small puff; the character wilts |
| 5–7 | A modest pop |
| 8–10 | A burst that grows with the score |
| 11 | The double biáng: two characters burst together |

- The burst lasts no longer than the pause before S5 opens (about 1.5 seconds) and never blocks input.
- It is decorative: screen readers ignore it, and the score is announced as text.
- **Reduced motion:** when the user's device asks for reduced motion, the character and score appear without movement, and S5 opens after the same pause.

## 6. Display Rules

### Scores

- Scores are whole numbers, shown without a scale ("8", not "8/10" or "8/11"). The note on S2 explains the scale.
- The **headline score** is the median. The mean is never shown.
- **Labels** go with each score wherever space allows: in the slider, on S3's summary, on S5 and on each review.

| Score | Label |
| --- | --- |
| 1 | Chopsticks on strike |
| 2 | A sad plate |
| 3 | Needed more of… everything |
| 4 | Meh, with extra chili |
| 5 | Fine. Just fine. |
| 6 | Getting somewhere |
| 7 | Would order again |
| 8 | Properly good |
| 9 | Dreaming about it |
| 10 | Outstanding |
| 11 | Biáng biáng!! |

### Lists and counts

- **Ranks** are shown only for ranked offerings (at least 3 reviews), as their position in the API's order.
- **Review counts** are pluralized: "1 review", "14 reviews". An offering with none shows "No reviews yet".
- **Biáng biáng count:** the doubled biáng character with the count, for example "𰻞𰻞 ×4", shown only when the count is above 0. On S2 it is a small badge next to the restaurant name, apart from the score; on S3 it follows the review count. Screen readers get "4 biáng biáng reviews".
- **Dates** show the local date of `created_at` in the form `12 Nov 2026`.
- **Optional fields** (dish description, restaurant address, review text) are omitted when absent, with no placeholder.
- **Search matches** are highlighted in result names, as dish search does today.

### The biáng character

- The character (traditional form, 𰻞) appears **single** as the brand mark and in the burst for scores 1 to 10. Wherever it stands for "biáng biáng" (the biáng biáng count, and the burst for 11), it is **doubled**: 𰻞𰻞. A single character is never used to mean "biáng biáng".
- Most fonts cannot display it (it was added to Unicode in 2020), so it is drawn as an SVG image bundled with the client. The SVG must be one we may use: drawn for the project, or taken from a source whose license allows it, with attribution if required. The current SVG is "Biáng (regular script).svg" from Wikimedia Commons, released into the public domain by its author; it is credited in the README.
- Where it appears as text in this document (𰻞), the app shows the SVG.

## 7. Out of Scope

- Editing or deleting reviews and restaurants
- Sorting or filtering the rankings
- A consistency indicator ("consistent" or "divisive"); the histogram shows the spread for now (SPEC §8)
- Dish characteristics in reviews (SPEC §8)
- Dark mode, themes and localization (the UI is in English)
- Installing the app on the home screen (a web app manifest); possible later
- Images and maps
