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
         * @description Returns dishes whose name contains `q`, ignoring case. Without `q`, returns
         *     all dishes. Dishes are ordered by name.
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
         *     1. average score, highest first;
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
    "/offerings/{offering_id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit a review for an offering */
        post: operations["createReview"];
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
             * @description Street address. Omitted when not available.
             * @example Kantstraße 88, 10627 Berlin
             */
            address?: string;
        };
        /**
         * Format: double
         * @description Mean of all review scores, or `null` if there are no reviews yet.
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
    createReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Offering identifier. */
                offering_id: components["parameters"]["OfferingId"];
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
}
