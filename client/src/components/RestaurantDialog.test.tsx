import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/http';
import { createRestaurant, searchRestaurants } from '../api/restaurants';
import type { Restaurant } from '../types/api';
import { RestaurantDialog } from './RestaurantDialog';

vi.mock('../api/restaurants');

const xianTaste: Restaurant = {
  id: 11,
  name: "Xi'an Taste",
  address: 'Kantstraße 12, 10623 Berlin',
};

/** The dialog with a button that opens it, as on S2. */
function Harness({ onChoose }: { onChoose: (r: Restaurant) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Review this dish
      </button>
      <RestaurantDialog
        open={open}
        onClose={() => setOpen(false)}
        onChoose={onChoose}
      />
    </>
  );
}

function setup() {
  const onChoose = vi.fn();
  render(<Harness onChoose={onChoose} />);
  const opener = screen.getByRole('button', { name: 'Review this dish' });
  act(() => opener.focus());
  fireEvent.click(opener);
  const dialog = screen.getByRole('dialog', { name: 'Which restaurant?' });
  const search = within(dialog).getByRole('combobox', {
    name: 'Search for a restaurant',
  });
  return { onChoose, opener, dialog, search };
}

function type(input: HTMLElement, value: string) {
  fireEvent.change(input, { target: { value } });
}

async function optionTexts() {
  const options = await screen.findAllByRole('option');
  return options.map((option) => option.textContent);
}

describe('D1 Choose a restaurant', () => {
  beforeEach(() => {
    vi.mocked(searchRestaurants).mockResolvedValue([xianTaste]);
  });

  it('opens with the search box focused and no options', () => {
    const { search } = setup();
    expect(search).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('searches after a pause, listing matches then the "Add" option', async () => {
    const { search } = setup();
    type(search, 'x');
    type(search, 'xi');
    type(search, 'xian');
    await screen.findByRole('option', { name: /Xi'an Taste/ });

    expect(await optionTexts()).toEqual([
      "Xi'an TasteKantstraße 12, 10623 Berlin",
      '+ Add “xian” as a new restaurant',
    ]);
    // Only the text the user paused on was searched for.
    expect(searchRestaurants).toHaveBeenCalledTimes(1);
    expect(searchRestaurants).toHaveBeenCalledWith(
      'xian',
      expect.any(AbortSignal),
    );
    expect(
      screen.getByRole('option', { name: /Xi'an Taste/ }).querySelector('mark'),
    ).toHaveTextContent("Xi'an");
  });

  it('offers only "Add" when nothing matches', async () => {
    vi.mocked(searchRestaurants).mockResolvedValue([]);
    const { search } = setup();
    type(search, 'pizza');
    await vi.waitFor(() => expect(searchRestaurants).toHaveBeenCalled());
    expect(await optionTexts()).toEqual(['+ Add “pizza” as a new restaurant']);
  });

  it('chooses a restaurant with the keyboard and closes', async () => {
    const { search, onChoose } = setup();
    type(search, 'xian');
    await screen.findByRole('option', { name: /Xi'an Taste/ });

    fireEvent.keyDown(search, { key: 'Enter' });
    expect(onChoose).toHaveBeenCalledWith(xianTaste);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows an error if the search fails', async () => {
    vi.mocked(searchRestaurants).mockRejectedValue(new ApiError(500));
    const { search } = setup();
    type(search, 'xian');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.',
    );
  });

  it('closes with the ✕ button, returning focus to the opener', () => {
    const { opener } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('closes on a click outside the content', () => {
    const { dialog, onChoose } = setup();
    fireEvent.click(dialog);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onChoose).not.toHaveBeenCalled();
  });

  describe('adding a restaurant', () => {
    async function openAddForm(query = 'Xian') {
      const result = setup();
      type(result.search, query);
      fireEvent.click(
        await screen.findByRole('option', { name: /as a new restaurant/ }),
      );
      return result;
    }

    it('pre-fills the name with the search text', async () => {
      await openAddForm();
      expect(
        screen.getByRole('dialog', { name: 'Add a restaurant' }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText('Name')).toHaveValue('Xian');
      expect(screen.getByLabelText('Address')).toHaveFocus();
    });

    it('requires a name and an address', async () => {
      await openAddForm();
      type(screen.getByLabelText('Name'), ' ');
      fireEvent.click(screen.getByRole('button', { name: 'Add restaurant' }));

      expect(screen.getByLabelText('Name')).toHaveAccessibleDescription(
        'Enter the restaurant’s name.',
      );
      expect(screen.getByLabelText('Address')).toHaveAccessibleDescription(
        'Enter the restaurant’s address.',
      );
      expect(screen.getByLabelText('Name')).toHaveFocus();
      expect(createRestaurant).not.toHaveBeenCalled();
    });

    it('chooses a newly created restaurant', async () => {
      vi.mocked(createRestaurant).mockResolvedValue({
        restaurant: xianTaste,
        created: true,
      });
      const { onChoose } = await openAddForm();
      type(screen.getByLabelText('Address'), ' Kantstraße 12 ');
      fireEvent.click(screen.getByRole('button', { name: 'Add restaurant' }));

      expect(screen.getByRole('button', { name: 'Adding…' })).toBeDisabled();
      await vi.waitFor(() => expect(onChoose).toHaveBeenCalledWith(xianTaste));
      expect(createRestaurant).toHaveBeenCalledWith({
        name: 'Xian',
        address: 'Kantstraße 12',
      });
    });

    it('shows an existing match before going on', async () => {
      vi.mocked(createRestaurant).mockResolvedValue({
        restaurant: xianTaste,
        created: false,
      });
      const { onChoose } = await openAddForm();
      type(screen.getByLabelText('Address'), 'Kantstrasse 12');
      fireEvent.click(screen.getByRole('button', { name: 'Add restaurant' }));

      expect(await screen.findByRole('status')).toHaveTextContent(
        "This restaurant is already listed: Xi'an Taste, Kantstraße 12, 10623 Berlin.",
      );
      expect(onChoose).not.toHaveBeenCalled();
      fireEvent.click(
        screen.getByRole('button', { name: 'Review this restaurant' }),
      );
      expect(onChoose).toHaveBeenCalledWith(xianTaste);
    });

    it('keeps the input when saving fails', async () => {
      vi.mocked(createRestaurant).mockRejectedValue(new ApiError(400));
      await openAddForm();
      type(screen.getByLabelText('Address'), 'Kantstraße 12');
      fireEvent.click(screen.getByRole('button', { name: 'Add restaurant' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Couldn’t save. Please check your input and try again.',
      );
      expect(screen.getByLabelText('Address')).toHaveValue('Kantstraße 12');
      expect(
        screen.getByRole('button', { name: 'Add restaurant' }),
      ).toBeEnabled();
    });

    it('"Back to search" returns to the previous search text', async () => {
      await openAddForm('xian');
      fireEvent.click(screen.getByRole('button', { name: 'Back to search' }));
      const search = screen.getByRole('combobox');
      expect(search).toHaveValue('xian');
      expect(search).toHaveFocus();
    });
  });
});
