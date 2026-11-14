import { act, fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDishes, getDishOfferings } from '../api/dishes';
import { searchRestaurants } from '../api/restaurants';
import { dishes, offerings, renderApp, spree } from '../testUtils';
import type { OfferingSummary } from '../types/api';

vi.mock('../api/dishes');
vi.mock('../api/restaurants');

/** Every offering row, ranked and unranked, in page order. */
async function rows() {
  await screen.findByRole('list', { name: 'Ranked restaurants' });
  return screen.getAllByRole('listitem');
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
    expect(first).toHaveTextContent('Median score 9');
    expect(first).toHaveTextContent('7 reviews');
    // The biáng biáng badge sits by the name, apart from the score column.
    expect(first.querySelector('.offering__restaurant')).toHaveTextContent(
      '2 biáng biáng reviews',
    );
    expect(first.querySelector('.offering__score')).not.toHaveTextContent(
      'biáng',
    );
    expect(first.querySelector('.offering__rank')).toHaveTextContent('1');
    expect(second).toHaveTextContent('2 reviews');
    expect(third).toHaveTextContent('No reviews yet');
    expect(screen.getByText(/11 is biáng biáng/)).toBeInTheDocument();
  });

  it('lists offerings with fewer than 3 reviews separately, unranked', async () => {
    renderApp('/dishes/1');
    const ranked = await screen.findByRole('list', {
      name: 'Ranked restaurants',
    });
    expect(within(ranked).getAllByRole('listitem')).toHaveLength(1);

    const unranked = screen.getByRole('region', {
      name: 'Not enough reviews yet',
    });
    const [silk, wedding] = within(unranked).getAllByRole('listitem');
    expect(silk).toHaveTextContent('Silk Road Canteen');
    expect(silk).toHaveTextContent('Median score 8');
    expect(silk).toHaveTextContent('Be one of the first to review it.');
    expect(silk.querySelector('.offering__rank')).toBeEmptyDOMElement();
    expect(wedding).not.toHaveTextContent('Median score');
    expect(wedding).not.toHaveTextContent('biáng biáng');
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

    expect(await screen.findByText('Bang! Review added.')).toBeInTheDocument();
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
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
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
