import type { Store } from '../repositories/store.js';
import type { Review, ReviewInput } from '../types/api.js';
import { NotFoundError, ValidationError } from './errors.js';
import { MAX_SCORE_NEEDING_TEXT } from './scores.js';

/**
 * Reviews the dish at a restaurant, creating the offering if the restaurant
 * doesn't offer the dish yet (ADR-007).
 *
 * All checks happen before the first write, and the store is synchronous, so
 * either both the offering and the review are created or neither is. With
 * SQLite this becomes an explicit transaction.
 */
export function createReview(
  store: Store,
  dishId: number,
  input: ReviewInput,
  now: () => Date = () => new Date(),
): Review {
  if (!store.getDish(dishId)) {
    throw new NotFoundError(`Dish ${dishId} does not exist.`);
  }
  // An unknown id in the body is a bad request, not a missing URL (ARCHITECTURE §7).
  if (!store.getRestaurant(input.restaurant_id)) {
    throw new ValidationError(
      `Restaurant ${input.restaurant_id} does not exist.`,
    );
  }
  // The contract checks the score is a whole number from 1 to 11; this rule
  // depends on two fields, so it needs code (SPEC FR-4).
  if (input.score <= MAX_SCORE_NEEDING_TEXT && !input.text?.trim()) {
    throw new ValidationError(
      `A review scoring ${input.score} must say what was wrong with the dish.`,
    );
  }

  const offering =
    store.findOffering(dishId, input.restaurant_id) ??
    store.insertOffering({
      dish_id: dishId,
      restaurant_id: input.restaurant_id,
    });

  const { dish_offering_id: _offering, ...review } = store.insertReview({
    dish_offering_id: offering.id,
    score: input.score,
    ...(input.text !== undefined && { text: input.text }),
    created_at: now().toISOString(),
  });
  return review;
}
