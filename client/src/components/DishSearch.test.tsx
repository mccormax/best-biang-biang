import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Dish } from '../types/dish';
import { DishSearch } from './DishSearch';

const dishes: Dish[] = [
  { id: 1, name: 'Biang Biang Noodles', description: 'Hand-pulled noodles' },
  { id: 2, name: 'Dan Dan Noodles', description: 'Spicy Sichuan noodles' },
  { id: 3, name: 'Döner Kebab', description: null },
  { id: 4, name: 'Pho Bo', description: 'Beef noodle soup' },
];

function setup(props: Partial<Parameters<typeof DishSearch>[0]> = {}) {
  const onSelect = vi.fn();
  render(
    <DishSearch
      dishes={dishes}
      status="ready"
      onSelect={onSelect}
      {...props}
    />,
  );
  const input = screen.getByRole('combobox', { name: 'Search for a dish' });
  return { input, onSelect };
}

function focus(element: HTMLElement) {
  act(() => element.focus());
}

function optionNames() {
  return within(screen.getByRole('listbox'))
    .getAllByRole('option')
    .map((option) => option.querySelector('.dish-search__name')?.textContent);
}

describe('DishSearch', () => {
  it('lists every dish, with descriptions, when focused', () => {
    const { input } = setup();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    focus(input);

    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(optionNames()).toEqual([
      'Biang Biang Noodles',
      'Dan Dan Noodles',
      'Döner Kebab',
      'Pho Bo',
    ]);
    expect(screen.getByText('Hand-pulled noodles')).toBeInTheDocument();
  });

  it('narrows the list as the user types, ignoring case and accents', () => {
    const { input } = setup();
    focus(input);

    fireEvent.change(input, { target: { value: 'NOODLE' } });
    expect(optionNames()).toEqual(['Biang Biang Noodles', 'Dan Dan Noodles']);

    fireEvent.change(input, { target: { value: 'doner' } });
    expect(optionNames()).toEqual(['Döner Kebab']);
  });

  it('highlights the matching part of each dish name', () => {
    const { input } = setup();
    focus(input);
    fireEvent.change(input, { target: { value: 'dan' } });

    expect(
      screen
        .getByRole('option', { name: /Dan Dan Noodles/ })
        .querySelector('mark'),
    ).toHaveTextContent('Dan');
  });

  it('says so when nothing matches', () => {
    const { input } = setup();
    focus(input);
    fireEvent.change(input, { target: { value: 'pizza' } });

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'No dishes match “pizza”.',
    );
  });

  it('picks the first match when Enter is pressed after typing', () => {
    const { input, onSelect } = setup();
    focus(input);
    fireEvent.change(input, { target: { value: 'noodles' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith(dishes[0]);
    expect(input).toHaveValue('Biang Biang Noodles');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('moves the highlight with the arrow keys', () => {
    const { input, onSelect } = setup();
    focus(input);
    fireEvent.change(input, { target: { value: 'noodles' } });

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    const active = screen.getByRole('option', { name: /Dan Dan Noodles/ });
    expect(active).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', active.id);

    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(dishes[1]);
  });

  it('does nothing on Enter when no dish is highlighted', () => {
    const { input, onSelect } = setup();
    focus(input);
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('chooses a dish when it is clicked', () => {
    const { input, onSelect } = setup();
    focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Pho Bo/ }));

    expect(onSelect).toHaveBeenCalledWith(dishes[3]);
    expect(input).toHaveValue('Pho Bo');
  });

  it('shows the full list again when reopened after choosing a dish', () => {
    const { input } = setup();
    focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Pho Bo/ }));
    act(() => input.blur());

    focus(input);
    expect(optionNames()).toHaveLength(dishes.length);
  });

  it('closes on Escape and on blur', () => {
    const { input } = setup();
    focus(input);
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    act(() => input.blur());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows a loading message while dishes load', () => {
    const { input } = setup({ dishes: [], status: 'loading' });
    focus(input);
    expect(screen.getByRole('status')).toHaveTextContent('Loading dishes…');
  });

  it('shows an error message when dishes failed to load', () => {
    const { input } = setup({ dishes: [], status: 'error' });
    focus(input);
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t load dishes');
  });
});
