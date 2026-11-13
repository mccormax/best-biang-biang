import type { Review, ReviewInput } from '../types/api';
import { request } from './http';

/** Reviews a dish at a restaurant (`createReview`). */
export async function createReview(
  dishId: number,
  input: ReviewInput,
): Promise<Review> {
  const { data } = await request<Review>(`/dishes/${dishId}/reviews`, {
    method: 'POST',
    body: input,
  });
  return data;
}
