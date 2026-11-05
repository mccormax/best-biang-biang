import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDishes, getDishOfferings } from '../api/dishes';
import type { Dish, DishOffering } from '../types/dish';
import { HomePage } from './HomePage';

vi.mock('../api/dishes', () => ({
  getDishes: vi.fn(),
  getDishOfferings: vi.fn(),
}));

const dishes: Dish[] = [
  { id: 1, name: 'Biang Biang Noodles', description: 'Hand-pulled noodles' },
  { id: 2, name: 'Lahmacun', description: null },
];

const offerings: DishOffering[] = [
  {
    id: 10,
    restaurant: {
      id: 1,
      name: 'Spree Hand-Pull Kitchen',
      address: 'Kantstraße 88',
    },
    averageScore: 8.9,
    reviewCount: 14,
  },
  {
    id: 11,
    restaurant: { id: 2, name: 'Silk Road Canteen', address: null },
    averageScore: 8,
    reviewCount: 1,
  },
  {
    id: 12,
    restaurant: { id: 3, name: 'Wedding Pho Corner', address: null },
    averageScore: null,
    reviewCount: 0,
  },
];

async function chooseDish(name: string) {
  const input = screen.getByRole('combobox', { name: 'Search for a dish' });
  act(() => input.focus());
  fireEvent.click(
    await screen.findByRole('option', { name: new RegExp(name) }),
  );
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.mocked(getDishes).mockResolvedValue(dishes);
    vi.mocked(getDishOfferings).mockResolvedValue(offerings);
  });

  it('starts with a prominent search and no results', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Best Biang Bang' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Search for a dish' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('loads and shows ranked offerings for the chosen dish', async () => {
    render(<HomePage />);
    await chooseDish('Biang Biang Noodles');

    expect(getDishOfferings).toHaveBeenCalledWith(1);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Biang Biang Noodles' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading restaurants…',
    );

    const rows = within(await screen.findByRole('list')).getAllByRole(
      'listitem',
    );
    expect(
      rows.map((row) => within(row).getByRole('heading').textContent),
    ).toEqual([
      'Spree Hand-Pull Kitchen',
      'Silk Road Canteen',
      'Wedding Pho Corner',
    ]);
    expect(rows[0]).toHaveTextContent('8.9/10');
    expect(rows[0]).toHaveTextContent('14 reviews');
    expect(rows[0]).toHaveTextContent('Kantstraße 88');
    expect(rows[1]).toHaveTextContent('8.0/10');
    expect(rows[1]).toHaveTextContent('1 review');
    expect(rows[2]).toHaveTextContent('No reviews yet');
  });

  it('shows a message when no restaurant serves the dish', async () => {
    vi.mocked(getDishOfferings).mockResolvedValue([]);
    render(<HomePage />);
    await chooseDish('Lahmacun');

    expect(
      await screen.findByText('No restaurants serve Lahmacun yet.'),
    ).toBeInTheDocument();
  });

  it('shows an error when offerings fail to load', async () => {
    vi.mocked(getDishOfferings).mockRejectedValue(new Error('boom'));
    render(<HomePage />);
    await chooseDish('Biang Biang Noodles');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Couldn’t load restaurants',
    );
  });

  it('ignores a slow response for a dish the user has moved away from', async () => {
    let resolveFirst: (value: DishOffering[]) => void = () => {};
    vi.mocked(getDishOfferings)
      .mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve)))
      .mockResolvedValueOnce([]);
    render(<HomePage />);

    await chooseDish('Biang Biang Noodles');
    act(() => screen.getByRole('combobox').blur());
    await chooseDish('Lahmacun');
    expect(
      await screen.findByText('No restaurants serve Lahmacun yet.'),
    ).toBeInTheDocument();

    await act(async () => resolveFirst(offerings));
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Lahmacun' }),
    ).toBeInTheDocument();
  });

  it('shows an error in the dropdown when dishes fail to load', async () => {
    vi.mocked(getDishes).mockRejectedValue(new Error('boom'));
    render(<HomePage />);
    act(() => screen.getByRole('combobox').focus());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Couldn’t load dishes',
    );
  });
});
