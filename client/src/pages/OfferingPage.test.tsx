import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDishes } from '../api/dishes';
import { ApiError } from '../api/http';
import { getOffering } from '../api/offerings';
import { dishes, renderApp, spree } from '../testUtils';
import type { Offering } from '../types/api';

vi.mock('../api/dishes');
vi.mock('../api/offerings');

const offering: Offering = {
  id: 10,
  dish: dishes[0],
  restaurant: spree,
  average_score: 8.8,
  review_count: 2,
  reviews: [
    {
      id: 2,
      score: 9.5,
      text: 'Excellent texture.',
      created_at: '2026-11-12T12:00:00Z',
    },
    { id: 1, score: 8, created_at: '2026-11-03T12:00:00Z' },
  ],
};

describe('S3 Offering details', () => {
  beforeEach(() => {
    vi.mocked(getDishes).mockResolvedValue(dishes);
    vi.mocked(getOffering).mockResolvedValue(offering);
  });

  it('shows the restaurant, dish, rating and reviews', async () => {
    renderApp('/offerings/10');

    expect(
      await screen.findByRole('heading', { name: 'Spree Hand-Pull Kitchen' }),
    ).toBeInTheDocument();
    expect(getOffering).toHaveBeenCalledWith(10, expect.any(AbortSignal));
    expect(screen.getByText('Kantstraße 88')).toBeInTheDocument();
    expect(screen.getByText(/8\.8/).parentElement).toHaveTextContent(
      '8.8/10 · 2 reviews',
    );
    expect(
      screen.getByRole('link', { name: '‹ Biang Biang Noodles' }),
    ).toHaveAttribute('href', '/dishes/1');

    const reviews = within(
      screen.getByRole('region', { name: 'Reviews' }),
    ).getAllByRole('listitem');
    expect(reviews[0]).toHaveTextContent('9.512 Nov 2026Excellent texture.');
    expect(reviews[1]).toHaveTextContent(/^8\.03 Nov 2026$/);
  });

  it('links to the review form for this dish and restaurant', async () => {
    renderApp('/offerings/10');
    expect(
      await screen.findByRole('link', { name: 'Write a review' }),
    ).toHaveAttribute('href', '/dishes/1/restaurants/1/review');
  });

  it('invites the first review when there are none', async () => {
    vi.mocked(getOffering).mockResolvedValue({
      ...offering,
      average_score: null,
      review_count: 0,
      reviews: [],
    });
    renderApp('/offerings/10');
    expect(
      await screen.findByText('No reviews yet. Be the first to review it.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Reviews' })).toBeNull();
  });

  it('shows "not found" for an offering that does not exist', async () => {
    vi.mocked(getOffering).mockRejectedValue(new ApiError(404));
    renderApp('/offerings/99');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This page doesn’t exist.',
    );
  });

  it('shows an error when loading fails', async () => {
    vi.mocked(getOffering).mockRejectedValue(new ApiError(0));
    renderApp('/offerings/10');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    );
  });
});
