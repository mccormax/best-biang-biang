import { act, fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDishes, getDishOfferings } from '../api/dishes';
import { searchRestaurants } from '../api/restaurants';
import { dishes, offerings, renderApp, spree } from '../testUtils';
import type { OfferingSummary } from '../types/api';

vi.mock('../api/dishes');
vi.mock('../api/restaurants');

async function rows() {
  return within(await screen.findByRole('list')).getAllByRole('listitem');
}

describe('S2 Dish rankings', () => {
  beforeEach(() => {
    vi.mocked(getDishes).mockResolvedValue(dishes);
    vi.mocked(getDishOfferings).mockResolvedValue(offerings);
  });

  it('shows the dish and its ranked offerings', async () => {
    renderApp('/dishes/1');

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Biang Biang Noodles',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hand-pulled noodles')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('Biang Biang Noodles');

    const [first, second, third] = await rows();
    expect(first).toHaveTextContent('Spree Hand-Pull Kitchen');
    expect(first).toHaveTextContent('Kantstraße 88');
    expect(first).toHaveTextContent('8.9/10');
    expect(first).toHaveTextContent('14 reviews');
    expect(second).toHaveTextContent('8.0/10');
    expect(second).toHaveTextContent('1 review');
    expect(third).toHaveTextContent('No reviews yet');
  });

  it('links each row to its offering details (S3)', async () => {
    renderApp('/dishes/1');
    const [first] = await rows();
    expect(within(first).getByRole('link')).toHaveAttribute(
      'href',
      '/offerings/10',
    );
  });

  it('offers a review when nobody serves the dish yet', async () => {
    vi.mocked(getDishOfferings).mockResolvedValue([]);
    renderApp('/dishes/2');

    expect(
      await screen.findByText('No restaurants serve Lahmacun yet.'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: 'Review this dish' }),
    ).toHaveLength(2);
  });

  it('shows an error when offerings fail to load', async () => {
    vi.mocked(getDishOfferings).mockRejectedValue(new Error('boom'));
    renderApp('/dishes/1');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Couldn’t load restaurants',
    );
  });

  it('thanks the user and highlights the restaurant after a review', async () => {
    renderApp('/dishes/1', { reviewedRestaurantId: spree.id });

    expect(
      await screen.findByText('Thanks — your review was added.'),
    ).toBeInTheDocument();
    const [first, second] = await rows();
    expect(first).toHaveClass('offering--highlighted');
    expect(second).not.toHaveClass('offering--highlighted');
  });

  it('switches dish from the search box, ignoring the old response', async () => {
    let resolveFirst: (value: OfferingSummary[]) => void = () => {};
    vi.mocked(getDishOfferings)
      .mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve)))
      .mockResolvedValueOnce([]);
    renderApp('/dishes/1');

    const search = await screen.findByRole('combobox');
    act(() => search.focus());
    fireEvent.click(screen.getByRole('option', { name: /Lahmacun/ }));
    expect(
      await screen.findByText('No restaurants serve Lahmacun yet.'),
    ).toBeInTheDocument();

    await act(async () => resolveFirst(offerings));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('"Review this dish" opens the restaurant dialog (D1)', async () => {
    vi.mocked(searchRestaurants).mockResolvedValue([]);
    renderApp('/dishes/1');
    await rows();

    fireEvent.click(screen.getByRole('button', { name: 'Review this dish' }));
    const dialog = screen.getByRole('dialog', { name: 'Which restaurant?' });
    expect(within(dialog).getByRole('combobox')).toHaveFocus();
  });
});
