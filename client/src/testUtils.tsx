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

/**
 * A score summary as the API computes it (SPEC FR-2), for test fixtures:
 * lower median, unrounded mean, 11-entry distribution.
 */
export function summaryOf(scores: number[]) {
  const sorted = [...scores].sort((a, b) => a - b);
  const n = sorted.length;
  return {
    review_count: n,
    mean_score: n ? sorted.reduce((sum, s) => sum + s, 0) / n : null,
    median_score: n ? sorted[Math.ceil(n / 2) - 1] : null,
    score_distribution: Array.from({ length: 11 }, (_, i) => ({
      score: i + 1,
      count: sorted.filter((s) => s === i + 1).length,
    })),
  };
}

// Ranked (3+ reviews) first, then too few reviews, then unrated, as the API
// returns them.
export const offerings: OfferingSummary[] = [
  { id: 10, restaurant: spree, ...summaryOf([11, 9, 10, 9, 11, 8, 9]) },
  { id: 11, restaurant: silkRoad, ...summaryOf([9, 8]) },
  { id: 12, restaurant: weddingPho, ...summaryOf([]) },
];
