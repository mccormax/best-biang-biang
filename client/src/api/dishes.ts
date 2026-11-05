import type { Dish, DishOffering } from '../types/dish';
import { mockDishes, mockOfferingsByDishId } from './mockData';

// TEMPORARY: these functions return sample data until the backend endpoints
// exist. When they do, replace the bodies with fetch calls to
// `GET /api/dishes` and `GET /api/dishes/:id/offerings`; callers won't change.

/** Simulated network latency, so loading states are visible during development. */
const MOCK_DELAY_MS = 300;

function withDelay<T>(value: T): Promise<T> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(value), MOCK_DELAY_MS),
  );
}

/** All dishes. The list is small, so the client filters it locally. */
export function getDishes(): Promise<Dish[]> {
  return withDelay(mockDishes);
}

/** Offerings for a dish, already ranked by the server. */
export function getDishOfferings(dishId: number): Promise<DishOffering[]> {
  return withDelay(mockOfferingsByDishId[dishId] ?? []);
}
