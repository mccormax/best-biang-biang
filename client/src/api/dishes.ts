import type { Dish, OfferingSummary } from '../types/api';
import { mockDishList, mockOfferingListsByDishId } from './mockData';

// TEMPORARY: these functions return sample data until the backend endpoints
// exist. When they do, replace the bodies with fetch calls to the operations
// in docs/openapi.yaml; callers won't change. The sample data has the exact
// response shapes, so only the transport changes.

/** Simulated network latency, so loading states are visible during development. */
const MOCK_DELAY_MS = 300;

function withDelay<T>(value: T): Promise<T> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(value), MOCK_DELAY_MS),
  );
}

/**
 * All dishes (`listDishes` without `q`). The list is small, so the client
 * filters it locally.
 */
export async function getDishes(): Promise<Dish[]> {
  const { items } = await withDelay(mockDishList);
  return items;
}

/** Offerings for a dish (`listDishOfferings`), already ranked by the server. */
export async function getDishOfferings(
  dishId: number,
): Promise<OfferingSummary[]> {
  const { items } = await withDelay(
    mockOfferingListsByDishId[dishId] ?? { items: [] },
  );
  return items;
}
