import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDishes } from '../api/dishes';
import { ApiError } from '../api/http';
import { getOffering } from '../api/offerings';
import { dishes, renderApp, spree, summaryOf } from '../testUtils';
import type { Offering } from '../types/api';

vi.mock('../api/dishes');
vi.mock('../api/offerings');

const offering: Offering = {
  id: 10,
  dish: dishes[0],
  restaurant: spree,
  ...summaryOf([11, 8, 8]),
  reviews: [
    {
      id: 3,
      score: 11,
      text: 'Perfect chew.',
      created_at: '2026-11-12T12:00:00Z',
    },
    { id: 2, score: 8, created_at: '2026-11-03T12:00:00Z' },
    { id: 1, score: 8, created_at: '2026-10-03T12:00:00Z' },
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
    const summary = screen.getByRole('region', { name: 'Score summary' });
    expect(summary).toHaveTextContent('Median score 8Properly good');
    expect(summary).toHaveTextContent('3 reviews');
    expect(summary).toHaveTextContent('1 biáng biáng review');
    expect(
      screen.getByRole('link', { name: '‹ Biang Biang Noodles' }),
    ).toHaveAttribute('href', '/dishes/1');

    const reviews = within(
      screen.getByRole('region', { name: 'Reviews' }),
    ).getAllByRole('listitem');
    expect(reviews[0]).toHaveTextContent(
      '11Biáng biáng!!12 Nov 2026Perfect chew.',
    );
    expect(reviews[1]).toHaveTextContent(/^8Properly good3 Nov 2026$/);
  });

  it('shows the score distribution, also as a list for screen readers', async () => {
    renderApp('/offerings/10');
    const histogram = await screen.findByRole('figure', {
      name: 'Score distribution',
    });
    const entries = within(histogram).getAllByRole('listitem');
    expect(entries).toHaveLength(11);
    expect(entries[0]).toHaveTextContent('1: 0 reviews');
    expect(entries[7]).toHaveTextContent('8: 2 reviews');
    expect(entries[10]).toHaveTextContent('11: 1 review');
    // Every column is labelled with its number, 11 included.
    expect(
      [...histogram.querySelectorAll('.histogram__score')].map(
        (label) => label.textContent,
      ),
    ).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11']);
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
      ...summaryOf([]),
      reviews: [],
    });
    renderApp('/offerings/10');
    expect(
      await screen.findByText('No reviews yet. Be the first to review it.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Reviews' })).toBeNull();
    expect(screen.queryByRole('figure')).toBeNull();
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
