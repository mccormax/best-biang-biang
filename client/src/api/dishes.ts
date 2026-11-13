import type {
  Dish,
  DishList,
  OfferingSummary,
  OfferingSummaryList,
} from '../types/api';
import { request } from './http';

/**
 * All dishes (`listDishes` without `q`). The list is small, so the client
 * loads it once and filters it locally (ARCHITECTURE §3).
 */
export async function getDishes(): Promise<Dish[]> {
  const { data } = await request<DishList>('/dishes');
  return data.items;
}

/** Offerings for a dish (`listDishOfferings`), already ranked by the server. */
export async function getDishOfferings(
  dishId: number,
  signal?: AbortSignal,
): Promise<OfferingSummary[]> {
  const { data } = await request<OfferingSummaryList>(
    `/dishes/${dishId}/offerings`,
    { signal },
  );
  return data.items;
}
