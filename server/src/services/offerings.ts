import type { OfferingRow, Store } from '../repositories/store.js';
import type { Offering, OfferingSummary, Review } from '../types/api.js';
import { NotFoundError } from './errors.js';
import { averageScore, compareOfferings } from './ratings.js';
import { compareNames, matches } from './text.js';

// Read operations for dishes and offerings. Store rows already have the
// contract's shapes, with optional fields left out rather than undefined.

export function searchDishes(store: Store, query = '') {
  return store
    .listDishes()
    .filter((dish) => matches(dish.name, query))
    .sort((a, b) => compareNames(a.name, b.name));
}

function summarize(store: Store, offering: OfferingRow): OfferingSummary {
  const restaurant = store.getRestaurant(offering.restaurant_id);
  if (!restaurant) {
    throw new Error(`Offering ${offering.id} has no restaurant.`);
  }
  const scores = store
    .listReviewsForOffering(offering.id)
    .map((review) => review.score);
  return {
    id: offering.id,
    restaurant,
    average_score: averageScore(scores),
    review_count: scores.length,
  };
}

/** The dish's offerings in ranked order (SPEC FR-2). */
export function listRankedOfferings(
  store: Store,
  dishId: number,
): OfferingSummary[] {
  if (!store.getDish(dishId)) {
    throw new NotFoundError(`Dish ${dishId} does not exist.`);
  }
  return store
    .listOfferingsForDish(dishId)
    .map((offering) => summarize(store, offering))
    .sort(compareOfferings);
}

/** An offering with its dish, restaurant and reviews (newest first). */
export function getOffering(store: Store, offeringId: number): Offering {
  const offering = store.getOffering(offeringId);
  if (!offering) {
    throw new NotFoundError(`Offering ${offeringId} does not exist.`);
  }
  const dish = store.getDish(offering.dish_id);
  if (!dish) throw new Error(`Offering ${offeringId} has no dish.`);

  const reviews: Review[] = store
    .listReviewsForOffering(offeringId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
    .map(({ dish_offering_id: _offering, ...review }) => review);

  return { ...summarize(store, offering), dish, reviews };
}
