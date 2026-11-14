import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { failureOf, isAbort } from '../api/http';
import { getRestaurant } from '../api/restaurants';
import { useDishes } from '../components/dishesContext';
import { NotFoundPage, PageLayout } from '../components/PageLayout';
import type { Dish, Restaurant } from '../types/api';
import { parseId } from '../utils/format';

/**
 * Navigation state carried between the review steps (S4 and S5). It lives in
 * the browser history entry, so Back and Forward restore it.
 */
export interface ReviewFlowState {
  /** The score to show selected on S4 (when returning to it). */
  score?: number;
  /** Whether the review started from another screen of the app. */
  startedInApp?: boolean;
  /** S5 was opened from S4, so S4 is the previous history entry. */
  fromScoreStep?: boolean;
  /** S5 should play the biáng burst on arrival (after "Next"). */
  burst?: boolean;
}

/** Navigation state set after a review is submitted (read by S2). */
export interface ReviewAddedState {
  reviewedRestaurantId: number;
}

type RestaurantState =
  | { status: 'loading' }
  | { status: 'ready'; data: Restaurant }
  | { status: 'not-found' }
  | { status: 'error' };

/**
 * Loads the dish and restaurant named in a review URL, then renders a review
 * step for them. Handles "not found", loading and errors for both steps.
 */
export function ReviewSubject({
  children,
}: {
  children: (dish: Dish, restaurant: Restaurant) => ReactNode;
}) {
  const params = useParams();
  const dishId = parseId(params.dishId);
  const restaurantId = parseId(params.restaurantId);
  const dishes = useDishes();

  if (dishId === null || restaurantId === null) return <NotFoundPage />;
  const dish =
    dishes.status === 'ready'
      ? dishes.data.find((d) => d.id === dishId)
      : undefined;
  if (dishes.status === 'ready' && !dish) return <NotFoundPage />;

  return (
    <RestaurantLoader
      key={restaurantId}
      restaurantId={restaurantId}
      dish={dish}
      dishesFailed={dishes.status === 'error'}
    >
      {children}
    </RestaurantLoader>
  );
}

function RestaurantLoader({
  restaurantId,
  dish,
  dishesFailed,
  children,
}: {
  restaurantId: number;
  dish: Dish | undefined;
  dishesFailed: boolean;
  children: (dish: Dish, restaurant: Restaurant) => ReactNode;
}) {
  const [restaurant, setRestaurant] = useState<RestaurantState>({
    status: 'loading',
  });

  useEffect(() => {
    const controller = new AbortController();
    getRestaurant(restaurantId, controller.signal).then(
      (data) => setRestaurant({ status: 'ready', data }),
      (error: unknown) => {
        if (isAbort(error)) return;
        setRestaurant({
          status: failureOf(error) === 'not-found' ? 'not-found' : 'error',
        });
      },
    );
    return () => controller.abort();
  }, [restaurantId]);

  if (restaurant.status === 'not-found') return <NotFoundPage />;

  let content: ReactNode;
  if (dishesFailed || restaurant.status === 'error') {
    content = (
      <p className="message message--error" role="alert">
        Something went wrong. Please try again.
      </p>
    );
  } else if (!dish || restaurant.status === 'loading') {
    content = (
      <p className="message" role="status">
        Loading…
      </p>
    );
  } else {
    content = children(dish, restaurant.data);
  }
  return <PageLayout>{content}</PageLayout>;
}

/** "at Xi'an Taste, Kantstraße 12" */
export function AtRestaurant({ restaurant }: { restaurant: Restaurant }) {
  return (
    <p className="details__address">
      at {restaurant.name}
      {restaurant.address && `, ${restaurant.address}`}
    </p>
  );
}
