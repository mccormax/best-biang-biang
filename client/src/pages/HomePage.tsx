import { useEffect, useRef, useState } from 'react';
import { getDishes, getDishOfferings } from '../api/dishes';
import { DishSearch } from '../components/DishSearch';
import { OfferingList } from '../components/OfferingList';
import type { AsyncState } from '../types/async';
import type { Dish, OfferingSummary } from '../types/api';

export function HomePage() {
  const [dishes, setDishes] = useState<AsyncState<Dish[]>>({
    status: 'loading',
  });
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [offerings, setOfferings] = useState<AsyncState<OfferingSummary[]>>({
    status: 'loading',
  });
  // Ignores responses for a dish the user has since moved away from.
  const latestRequest = useRef(0);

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

  function handleSelect(dish: Dish) {
    setSelectedDish(dish);
    setOfferings({ status: 'loading' });
    const requestId = ++latestRequest.current;
    getDishOfferings(dish.id).then(
      (data) => {
        if (requestId === latestRequest.current)
          setOfferings({ status: 'ready', data });
      },
      () => {
        if (requestId === latestRequest.current)
          setOfferings({ status: 'error' });
      },
    );
  }

  return (
    <main className={`home ${selectedDish ? 'home--results' : 'home--hero'}`}>
      <header className="home__header">
        <h1 className="home__title">Best Biang Bang</h1>
        {!selectedDish && (
          <p className="home__tagline">
            Find the best version of any dish in Berlin.
          </p>
        )}
        <DishSearch
          dishes={dishes.status === 'ready' ? dishes.data : []}
          status={dishes.status}
          onSelect={handleSelect}
        />
      </header>
      {selectedDish && (
        <OfferingList dish={selectedDish} offerings={offerings} />
      )}
    </main>
  );
}
