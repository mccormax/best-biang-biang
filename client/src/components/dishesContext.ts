import { createContext, useContext } from 'react';
import type { AsyncState } from '../types/async';
import type { Dish } from '../types/api';

/** The full dish list, loaded once for the whole app (ARCHITECTURE §3). */
export const DishesContext = createContext<AsyncState<Dish[]> | null>(null);

export function useDishes(): AsyncState<Dish[]> {
  const dishes = useContext(DishesContext);
  if (!dishes) throw new Error('useDishes must be used inside DishesProvider');
  return dishes;
}
