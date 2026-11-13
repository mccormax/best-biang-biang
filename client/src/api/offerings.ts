import type { Offering } from '../types/api';
import { request } from './http';

/** An offering with its dish, restaurant and reviews (`getOffering`). */
export async function getOffering(
  offeringId: number,
  signal?: AbortSignal,
): Promise<Offering> {
  const { data } = await request<Offering>(`/offerings/${offeringId}`, {
    signal,
  });
  return data;
}
