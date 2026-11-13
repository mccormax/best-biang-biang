import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getDishes } from '../api/dishes';
import type { AsyncState } from '../types/async';
import type { Dish } from '../types/api';
import { DishesContext } from './dishesContext';

/** Loads the dish list once and shares it with every screen. */
export function DishesProvider({ children }: { children: ReactNode }) {
  const [dishes, setDishes] = useState<AsyncState<Dish[]>>({
    status: 'loading',
  });

  useEffect(() => {
    let cancelled = false;
    getDishes().then(
      (data) => {
        if (!cancelled) setDishes({ status: 'ready', data });
      },
      () => {
        if (!cancelled) setDishes({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return <DishesContext value={dishes}>{children}</DishesContext>;
}
