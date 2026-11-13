import { act, fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDishes, getDishOfferings } from './api/dishes';
import { dishes, offerings, renderApp } from './testUtils';

vi.mock('./api/dishes');

describe('navigation', () => {
  beforeEach(() => {
    vi.mocked(getDishes).mockResolvedValue(dishes);
    vi.mocked(getDishOfferings).mockResolvedValue(offerings);
  });

  it('S1 shows a prominent title and dish search', () => {
    renderApp('/');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Best Biang Bang' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Find the best version/)).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Search for a dish' }),
    ).toBeInTheDocument();
  });

  it('choosing a dish on S1 opens its rankings (S2)', async () => {
    renderApp('/');
    act(() => screen.getByRole('combobox').focus());
    fireEvent.click(
      await screen.findByRole('option', { name: /Biang Biang Noodles/ }),
    );

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Biang Biang Noodles',
      }),
    ).toBeInTheDocument();
    expect(getDishOfferings).toHaveBeenCalledWith(1, expect.any(AbortSignal));
  });

  it('the site title links home from other screens', async () => {
    renderApp('/dishes/1');
    await screen.findByRole('heading', { level: 2 });
    fireEvent.click(screen.getByRole('link', { name: 'Best Biang Bang' }));
    expect(
      await screen.findByText(/Find the best version/),
    ).toBeInTheDocument();
  });

  it.each(['/nowhere', '/dishes/abc', '/offerings/0'])(
    'shows "not found" for %s',
    (path) => {
      renderApp(path);
      expect(screen.getByRole('alert')).toHaveTextContent(
        'This page doesn’t exist.',
      );
      expect(
        screen.getByRole('link', { name: 'Go to the home page' }),
      ).toHaveAttribute('href', '/');
    },
  );

  it('shows "not found" for a dish that does not exist', async () => {
    renderApp('/dishes/99');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This page doesn’t exist.',
    );
  });
});
