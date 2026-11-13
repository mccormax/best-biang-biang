import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from './App';
import { DishesProvider } from './components/DishesProvider';
import type { Dish, OfferingSummary } from './types/api';

/**
 * Renders the whole app at `path`, with an in-memory router instead of the
 * browser's address bar. Tests mock the modules in `src/api/`.
 */
export function renderApp(path: string, state?: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <DishesProvider>
        <AppRoutes />
      </DishesProvider>
    </MemoryRouter>,
  );
}

export const dishes: Dish[] = [
  { id: 1, name: 'Biang Biang Noodles', description: 'Hand-pulled noodles' },
  { id: 2, name: 'Lahmacun' },
];

export const spree = {
  id: 1,
  name: 'Spree Hand-Pull Kitchen',
  address: 'Kantstraße 88',
};
export const silkRoad = { id: 2, name: 'Silk Road Canteen' };
export const weddingPho = { id: 3, name: 'Wedding Pho Corner' };

export const offerings: OfferingSummary[] = [
  { id: 10, restaurant: spree, average_score: 8.9, review_count: 14 },
  { id: 11, restaurant: silkRoad, average_score: 8, review_count: 1 },
  { id: 12, restaurant: weddingPho, average_score: null, review_count: 0 },
];
