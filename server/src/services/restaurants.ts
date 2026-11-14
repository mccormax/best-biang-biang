import type { Store } from '../repositories/store.js';
import type { Restaurant, RestaurantInput } from '../types/api.js';
import { NotFoundError, ValidationError } from './errors.js';
import { compareNames, matches, normalize } from './text.js';

/** Up to `limit` restaurants matching `query`, ordered by name (ADR-011). */
export function searchRestaurants(
  store: Store,
  query: string | undefined,
  limit: number,
): Restaurant[] {
  return store
    .listRestaurants()
    .filter((restaurant) => matches(restaurant.name, query ?? ''))
    .sort((a, b) => compareNames(a.name, b.name))
    .slice(0, limit);
}

export function getRestaurant(store: Store, id: number): Restaurant {
  const restaurant = store.getRestaurant(id);
  if (!restaurant) throw new NotFoundError(`Restaurant ${id} does not exist.`);
  return restaurant;
}

/**
 * Get-or-create (ADR-008): returns the existing restaurant if one has the
 * same name and address under the FR-7 rules, otherwise creates it.
 */
export function getOrCreateRestaurant(
  store: Store,
  input: RestaurantInput,
): { restaurant: Restaurant; created: boolean } {
  // The contract requires non-empty strings; these rules need code.
  if (normalize(input.name) === '') {
    throw new ValidationError(
      'Restaurant name must contain at least one letter or digit.',
    );
  }
  if (normalize(input.address) === '') {
    throw new ValidationError(
      'Restaurant address must contain at least one letter or digit.',
    );
  }

  const existing = store.findRestaurantByNameAndAddress(
    input.name,
    input.address,
  );
  if (existing) return { restaurant: existing, created: false };

  const restaurant = store.insertRestaurant({
    name: input.name.trim(),
    address: input.address.trim(),
  });
  return { restaurant, created: true };
}
