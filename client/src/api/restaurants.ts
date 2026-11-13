import type { Restaurant, RestaurantInput, RestaurantList } from '../types/api';
import { request } from './http';

/** Restaurants whose name matches `query` (`listRestaurants`). */
export async function searchRestaurants(
  query: string,
  signal?: AbortSignal,
): Promise<Restaurant[]> {
  const { data } = await request<RestaurantList>(
    `/restaurants?${new URLSearchParams({ q: query })}`,
    { signal },
  );
  return data.items;
}

/** One restaurant (`getRestaurant`). */
export async function getRestaurant(
  restaurantId: number,
  signal?: AbortSignal,
): Promise<Restaurant> {
  const { data } = await request<Restaurant>(`/restaurants/${restaurantId}`, {
    signal,
  });
  return data;
}

/**
 * Adds a restaurant, or finds the existing one with the same name and
 * address (`createRestaurant`, get-or-create). `created` is false when the
 * server returned an existing restaurant (200 rather than 201).
 */
export async function createRestaurant(
  input: RestaurantInput,
): Promise<{ restaurant: Restaurant; created: boolean }> {
  const { status, data } = await request<Restaurant>('/restaurants', {
    method: 'POST',
    body: input,
  });
  return { restaurant: data, created: status === 201 };
}
