import { normalize } from '../services/text.js';

// Data access for the in-memory store. Rows mirror the tables in
// ARCHITECTURE §5 (snake_case columns), so this module can later be replaced
// by one backed by SQLite without changing the services that use it.
//
// Every function is synchronous and the store lives in one process, so a
// sequence of calls made without awaiting anything in between cannot be
// interleaved with another request: it behaves like a transaction.

export interface DishRow {
  id: number;
  name: string;
  description?: string;
}

export interface RestaurantRow {
  id: number;
  name: string;
  address?: string;
}

export interface OfferingRow {
  id: number;
  dish_id: number;
  restaurant_id: number;
}

export interface ReviewRow {
  id: number;
  dish_offering_id: number;
  score: number;
  text?: string;
  created_at: string;
}

export interface Seed {
  dishes: DishRow[];
  restaurants: RestaurantRow[];
  offerings: OfferingRow[];
  reviews: ReviewRow[];
}

/** Thrown when an insert would break a uniqueness rule. */
export class UniqueConstraintError extends Error {}

/** Normalized name and address: unique per restaurant (ADR-008). */
function restaurantKey(name: string, address: string | undefined) {
  return `${normalize(name)}\u0000${normalize(address ?? '')}`;
}

export type Store = ReturnType<typeof createStore>;

export function createStore(seed: Seed) {
  // Copies, so tests that modify a store don't affect each other.
  const dishes = new Map(seed.dishes.map((row) => [row.id, { ...row }]));
  const restaurants = new Map(
    seed.restaurants.map((row) => [row.id, { ...row }]),
  );
  const offerings = new Map(seed.offerings.map((row) => [row.id, { ...row }]));
  const reviews = new Map(seed.reviews.map((row) => [row.id, { ...row }]));

  // Indexes standing in for UNIQUE constraints.
  const restaurantIdsByKey = new Map<string, number>();
  for (const row of restaurants.values()) {
    restaurantIdsByKey.set(restaurantKey(row.name, row.address), row.id);
  }
  const offeringIdsByPair = new Map<string, number>();
  for (const row of offerings.values()) {
    offeringIdsByPair.set(`${row.dish_id}:${row.restaurant_id}`, row.id);
  }

  const nextId = (table: Map<number, unknown>) =>
    Math.max(0, ...table.keys()) + 1;

  return {
    listDishes: (): DishRow[] => [...dishes.values()],
    getDish: (id: number) => dishes.get(id),

    listRestaurants: (): RestaurantRow[] => [...restaurants.values()],
    getRestaurant: (id: number) => restaurants.get(id),
    findRestaurantByNameAndAddress(name: string, address: string) {
      const id = restaurantIdsByKey.get(restaurantKey(name, address));
      return id === undefined ? undefined : restaurants.get(id);
    },
    insertRestaurant(values: Omit<RestaurantRow, 'id'>): RestaurantRow {
      const key = restaurantKey(values.name, values.address);
      if (restaurantIdsByKey.has(key)) {
        throw new UniqueConstraintError('Restaurant already exists.');
      }
      const row = { id: nextId(restaurants), ...values };
      restaurants.set(row.id, row);
      restaurantIdsByKey.set(key, row.id);
      return row;
    },

    listOfferingsForDish: (dishId: number): OfferingRow[] =>
      [...offerings.values()].filter((row) => row.dish_id === dishId),
    getOffering: (id: number) => offerings.get(id),
    findOffering(dishId: number, restaurantId: number) {
      const id = offeringIdsByPair.get(`${dishId}:${restaurantId}`);
      return id === undefined ? undefined : offerings.get(id);
    },
    insertOffering(values: Omit<OfferingRow, 'id'>): OfferingRow {
      const pair = `${values.dish_id}:${values.restaurant_id}`;
      if (offeringIdsByPair.has(pair)) {
        throw new UniqueConstraintError('Offering already exists.');
      }
      const row = { id: nextId(offerings), ...values };
      offerings.set(row.id, row);
      offeringIdsByPair.set(pair, row.id);
      return row;
    },

    listReviewsForOffering: (offeringId: number): ReviewRow[] =>
      [...reviews.values()].filter(
        (row) => row.dish_offering_id === offeringId,
      ),
    insertReview(values: Omit<ReviewRow, 'id'>): ReviewRow {
      const row = { id: nextId(reviews), ...values };
      reviews.set(row.id, row);
      return row;
    },
  };
}
