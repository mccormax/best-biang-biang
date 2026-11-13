// GENERATED FILE: do not edit.
// Source: docs/openapi.yaml. Regenerate with `npm run generate:api`.

export interface paths {
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Check that the API is running
         * @description Returns `204 No Content` when the API is able to serve requests.
         */
        get: operations["getHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dishes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search dishes by name
         * @description Returns dishes whose name contains `q` under the text matching rules
         *     (`docs/SPEC.md` FR-7: case, accents, punctuation and whitespace are
         *     ignored). Without `q`, returns all dishes. Dishes are ordered by name.
         *
         *     The MVP client calls this without `q` and filters locally; `q` is
         *     provided for when the dish list grows.
         */
        get: operations["listDishes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dishes/{dish_id}/offerings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List ranked offerings for a dish
         * @description Returns the restaurants serving the dish, ranked by:
         *
         *     1. average score (rounded to one decimal place, as returned), highest first;
         *     2. review count, highest first;
         *     3. restaurant name, alphabetically.
         *
         *     Offerings without reviews (`average_score: null`) come after all rated
         *     offerings.
         */
        get: operations["listDishOfferings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/dishes/{dish_id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Review a dish at a restaurant
         * @description Creates a review of the dish at the restaurant given by `restaurant_id`.
         *     If the restaurant does not yet offer the dish, the offering is created
         *     together with the review: both are created, or neither is.
         *
         *     Returns `400` if `restaurant_id` does not identify an existing
         *     restaurant, and `404` if the dish does not exist.
         */
        post: operations["createReview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/restaurants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search restaurants by name
         * @description Returns restaurants whose name contains `q` under the text matching
         *     rules (`docs/SPEC.md` FR-7). Without `q`, returns all restaurants.
         *     Restaurants are ordered by name.
         */
        get: operations["listRestaurants"];
        put?: never;
        /**
         * Add a restaurant, or find the existing one
         * @description Get-or-create. If a restaurant with the same name and address already
         *     exists under the text matching rules (`docs/SPEC.md` FR-7), it is
         *     returned unchanged with `200`. Otherwise a new restaurant is created
         *     and returned with `201`.
         *
         *     The name and address must each contain at least one letter or digit;
         *     this is checked in server code.
         */
        post: operations["createRestaurant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/restaurants/{restaurant_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a restaurant */
        get: operations["getRestaurant"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offerings/{offering_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an offering with its reviews
         * @description Reviews are ordered newest first.
         */
        get: operations["getOffering"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * Format: int64
         * @example 1
         */
        Id: number;
        Dish: {
            id: components["schemas"]["Id"];
            /** @example Biang Biang Noodles */
            name: string;
            /**
             * @description Short description. Omitted when not available.
             * @example Wide hand-pulled Shaanxi noodles with chili oil.
             */
            description?: string;
        };
        DishList: {
            items: components["schemas"]["Dish"][];
        };
        Restaurant: {
            id: components["schemas"]["Id"];
            /** @example Spree Hand-Pull Kitchen */
            name: string;
            /**
             * @description Street address. Always present for restaurants added through the
             *     API; may be omitted for seeded restaurants.
             * @example Kantstraße 88, 10627 Berlin
             */
            address?: string;
        };
        RestaurantList: {
            items: components["schemas"]["Restaurant"][];
        };
        RestaurantInput: {
            /** @example Xi'an Taste */
            name: string;
            /** @example Kantstraße 12, 10623 Berlin */
            address: string;
        };
        /**
         * Format: double
         * @description Mean of all review scores, rounded half up to one decimal place (for
         *     example, 8.65 becomes 8.7), or `null` if there are no reviews yet.
         *     Clients should display it with one decimal place (8.0, not 8).
         * @example 8.7
         */
        AverageScore: number | null;
        /**
         * Format: int32
         * @example 12
         */
        ReviewCount: number;
        /** @description A dish served by a restaurant, with its dish-specific rating. */
        OfferingSummary: {
            id: components["schemas"]["Id"];
            restaurant: components["schemas"]["Restaurant"];
            average_score: components["schemas"]["AverageScore"];
            review_count: components["schemas"]["ReviewCount"];
        };
        OfferingSummaryList: {
            /** @description Offerings in ranked order (see `listDishOfferings`). */
            items: components["schemas"]["OfferingSummary"][];
        };
        /** @description An offering with its dish, restaurant and reviews. */
        Offering: {
            id: components["schemas"]["Id"];
            dish: components["schemas"]["Dish"];
            restaurant: components["schemas"]["Restaurant"];
            average_score: components["schemas"]["AverageScore"];
            review_count: components["schemas"]["ReviewCount"];
            /** @description Reviews, newest first. */
            reviews: components["schemas"]["Review"][];
        };
        /**
         * Format: double
         * @description Score from 0 to 10 inclusive, with at most one decimal place.
         * @example 8.5
         */
        Score: number;
        /**
         * @description Optional written review.
         * @example Excellent texture and depth of flavor.
         */
        ReviewText: string;
        ReviewInput: {
            restaurant_id: components["schemas"]["Id"];
            score: components["schemas"]["Score"];
            text?: components["schemas"]["ReviewText"];
        };
        Review: {
            id: components["schemas"]["Id"];
            score: components["schemas"]["Score"];
            text?: components["schemas"]["ReviewText"];
            /**
             * Format: date-time
             * @description When the review was submitted (RFC 3339, UTC).
             * @example 2026-11-13T09:30:00Z
             */
            created_at: string;
        };
        /** @description Error details as defined by RFC 9457 (Problem Details for HTTP APIs). */
        Problem: {
            /**
             * Format: uri-reference
             * @description URI identifying the problem type. Absent means `about:blank`.
             */
            type?: string;
            /**
             * @description Short summary of the problem type; for `about:blank`, the HTTP reason phrase.
             * @example Bad Request
             */
            title?: string;
            /**
             * Format: int32
             * @description Advisory copy of the HTTP status code.
             * @example 400
             */
            status?: number;
            /** @description Explanation specific to this occurrence of the problem. */
            detail?: string;
            /**
             * Format: uri-reference
             * @description URI reference identifying this occurrence of the problem.
             */
            instance?: string;
        };
    };
    responses: {
        /** @description The request is malformed or violates the contract. */
        BadRequest: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                /**
                 * @example {
                 *       "title": "Bad Request",
                 *       "status": 400,
                 *       "detail": "request/body/score must be <= 10"
                 *     }
                 */
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description The requested resource does not exist. */
        NotFound: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                /**
                 * @example {
                 *       "title": "Not Found",
                 *       "status": 404,
                 *       "detail": "Offering 42 does not exist."
                 *     }
                 */
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
        /** @description Any other error, for example an unexpected server error. */
        Problem: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                /**
                 * @example {
                 *       "title": "Internal Server Error",
                 *       "status": 500,
                 *       "detail": "An unexpected error occurred."
                 *     }
                 */
                "application/problem+json": components["schemas"]["Problem"];
            };
        };
    };
    parameters: {
        /** @description Dish identifier. */
        DishId: components["schemas"]["Id"];
        /** @description Offering identifier. */
        OfferingId: components["schemas"]["Id"];
        /** @description Restaurant identifier. */
        RestaurantId: components["schemas"]["Id"];
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getHealth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The API is running. */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            default: components["responses"]["Problem"];
        };
    };
    listDishes: {
        parameters: {
            query?: {
                /**
                 * @description Text to search for anywhere in the dish name.
                 * @example noodles
                 */
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Matching dishes (possibly none). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DishList"];
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Problem"];
        };
    };
    listDishOfferings: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Dish identifier. */
                dish_id: components["parameters"]["DishId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Ranked offerings (possibly none). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OfferingSummaryList"];
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Problem"];
        };
    };
    createReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Dish identifier. */
                dish_id: components["parameters"]["DishId"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewInput"];
            };
        };
        responses: {
            /** @description The review was created. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Review"];
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Problem"];
        };
    };
    listRestaurants: {
        parameters: {
            query?: {
                /**
                 * @description Text to search for anywhere in the restaurant name.
                 * @example xian
                 */
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Matching restaurants (possibly none). */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestaurantList"];
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Problem"];
        };
    };
    createRestaurant: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RestaurantInput"];
            };
        };
        responses: {
            /** @description A matching restaurant already exists; it is returned unchanged. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Restaurant"];
                };
            };
            /** @description The restaurant was created. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Restaurant"];
                };
            };
            400: components["responses"]["BadRequest"];
            default: components["responses"]["Problem"];
        };
    };
    getRestaurant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Restaurant identifier. */
                restaurant_id: components["parameters"]["RestaurantId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The restaurant. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Restaurant"];
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Problem"];
        };
    };
    getOffering: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Offering identifier. */
                offering_id: components["parameters"]["OfferingId"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The offering. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Offering"];
                };
            };
            400: components["responses"]["BadRequest"];
            404: components["responses"]["NotFound"];
            default: components["responses"]["Problem"];
        };
    };
}
