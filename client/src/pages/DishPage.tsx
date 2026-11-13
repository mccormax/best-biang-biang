import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { getDishOfferings } from '../api/dishes';
import { isAbort } from '../api/http';
import { DishSearch } from '../components/DishSearch';
import { useDishes } from '../components/dishesContext';
import { OfferingList } from '../components/OfferingList';
import { NotFoundPage, PageLayout } from '../components/PageLayout';
import { RestaurantDialog } from '../components/RestaurantDialog';
import type { AsyncState } from '../types/async';
import type { Dish, OfferingSummary } from '../types/api';
import { parseId } from '../utils/format';

/** Navigation state set by S4 after a review is submitted. */
export interface ReviewAddedState {
  reviewedRestaurantId: number;
}

/** S2 Dish rankings. */
export function DishPage() {
  const dishId = parseId(useParams().dishId);
  const dishes = useDishes();

  if (dishes.status === 'ready') {
    const dish = dishes.data.find((d) => d.id === dishId);
    if (!dish) return <NotFoundPage />;
    // A new key for each dish starts its rankings with fresh state.
    return <DishRankings key={dish.id} dish={dish} dishes={dishes.data} />;
  }
  if (dishId === null) return <NotFoundPage />;

  return (
    <PageLayout>
      {dishes.status === 'loading' ? (
        <p className="message" role="status">
          Loading…
        </p>
      ) : (
        <p className="message message--error" role="alert">
          Couldn’t load dishes. Please try again later.
        </p>
      )}
    </PageLayout>
  );
}

function DishRankings({ dish, dishes }: { dish: Dish; dishes: Dish[] }) {
  const navigate = useNavigate();
  const reviewAdded = useLocation().state as ReviewAddedState | null;
  const [offerings, setOfferings] = useState<AsyncState<OfferingSummary[]>>({
    status: 'loading',
  });
  const [choosingRestaurant, setChoosingRestaurant] = useState(false);

  useEffect(() => {
    // Aborting on cleanup cancels the request if the user leaves the page
    // first (or React's development mode mounts the component twice).
    const controller = new AbortController();
    getDishOfferings(dish.id, controller.signal).then(
      (data) => setOfferings({ status: 'ready', data }),
      (error: unknown) => {
        if (!isAbort(error)) setOfferings({ status: 'error' });
      },
    );
    return () => controller.abort();
  }, [dish.id]);

  return (
    <PageLayout
      headerContent={
        <DishSearch
          dishes={dishes}
          status="ready"
          selectedName={dish.name}
          onSelect={(chosen) => navigate(`/dishes/${chosen.id}`)}
        />
      }
    >
      <section className="offerings" aria-labelledby="dish-heading">
        {reviewAdded && (
          <p className="notice" role="status">
            Thanks — your review was added.
          </p>
        )}
        <header className="offerings__header">
          <h2 id="dish-heading">{dish.name}</h2>
          {dish.description && (
            <p className="offerings__description">{dish.description}</p>
          )}
          <button
            type="button"
            className="button"
            onClick={() => setChoosingRestaurant(true)}
          >
            Review this dish
          </button>
        </header>
        <OfferingList
          dish={dish}
          offerings={offerings}
          highlightRestaurantId={reviewAdded?.reviewedRestaurantId}
          onReview={() => setChoosingRestaurant(true)}
        />
      </section>
      <RestaurantDialog
        open={choosingRestaurant}
        onClose={() => setChoosingRestaurant(false)}
        onChoose={(restaurant) =>
          navigate(`/dishes/${dish.id}/restaurants/${restaurant.id}/review`)
        }
      />
    </PageLayout>
  );
}
