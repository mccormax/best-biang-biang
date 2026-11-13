import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { getDishes, getDishOfferings } from '../api/dishes';
import { ApiError } from '../api/http';
import { getRestaurant } from '../api/restaurants';
import { createReview } from '../api/reviews';
import { DishesProvider } from '../components/DishesProvider';
import { dishes, offerings, renderApp, spree } from '../testUtils';

vi.mock('../api/dishes');
vi.mock('../api/restaurants');
vi.mock('../api/reviews');

const reviewPath = '/dishes/1/restaurants/1/review';

async function form() {
  await screen.findByRole('heading', { name: 'Review Biang Biang Noodles' });
  return {
    score: screen.getByLabelText('Score (0–10)'),
    text: screen.getByLabelText('Your review (optional)'),
    submit: screen.getByRole('button', { name: 'Submit review' }),
  };
}

describe('S4 Write a review', () => {
  beforeEach(() => {
    vi.mocked(getDishes).mockResolvedValue(dishes);
    vi.mocked(getDishOfferings).mockResolvedValue(offerings);
    vi.mocked(getRestaurant).mockResolvedValue(spree);
    vi.mocked(createReview).mockResolvedValue({
      id: 99,
      score: 8.5,
      created_at: '2026-11-13T12:00:00Z',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('names the dish and the restaurant', async () => {
    renderApp(reviewPath);
    await form();
    expect(getRestaurant).toHaveBeenCalledWith(1, expect.any(AbortSignal));
    expect(
      screen.getByText('at Spree Hand-Pull Kitchen, Kantstraße 88'),
    ).toBeInTheDocument();
  });

  it.each([
    ['', 'Enter a score.'],
    ['11', 'Score must be between 0 and 10.'],
    ['8.55', 'Use at most one decimal place.'],
  ])('rejects the score %j: %s', async (value, message) => {
    renderApp(reviewPath);
    const { score, submit } = await form();
    fireEvent.change(score, { target: { value } });
    fireEvent.click(submit);

    expect(score).toHaveAccessibleDescription(message);
    expect(score).toHaveAttribute('aria-invalid', 'true');
    expect(score).toHaveFocus();
    expect(createReview).not.toHaveBeenCalled();
  });

  it('counts characters in the review text', async () => {
    renderApp(reviewPath);
    const { text } = await form();
    expect(screen.getByText('0 / 2000')).toBeInTheDocument();
    fireEvent.change(text, { target: { value: 'Great' } });
    expect(text).toHaveAccessibleDescription('5 / 2000');
    expect(text).toHaveAttribute('maxLength', '2000');
  });

  it('submits and returns to the rankings with a confirmation', async () => {
    renderApp(reviewPath);
    const { score, text, submit } = await form();
    fireEvent.change(score, { target: { value: '8,5' } });
    fireEvent.change(text, { target: { value: '  Great chew.  ' } });
    fireEvent.click(submit);

    expect(screen.getByRole('button', { name: 'Submitting…' })).toBeDisabled();
    expect(
      await screen.findByText('Thanks — your review was added.'),
    ).toBeInTheDocument();
    expect(createReview).toHaveBeenCalledWith(1, {
      restaurant_id: 1,
      score: 8.5,
      text: 'Great chew.',
    });
    expect(
      screen.getByRole('heading', { level: 2, name: 'Biang Biang Noodles' }),
    ).toBeInTheDocument();
  });

  it('leaves out empty review text', async () => {
    renderApp(reviewPath);
    const { score, submit } = await form();
    fireEvent.change(score, { target: { value: '7' } });
    fireEvent.click(submit);

    await screen.findByText('Thanks — your review was added.');
    expect(createReview).toHaveBeenCalledWith(1, {
      restaurant_id: 1,
      score: 7,
    });
  });

  it.each([
    [400, 'Couldn’t save. Please check your input and try again.'],
    [500, 'Something went wrong. Please try again.'],
    [0, 'Something went wrong. Please try again.'],
    [404, 'This page doesn’t exist.'],
  ])(
    'keeps the input when submitting fails with %i',
    async (status, message) => {
      vi.mocked(createReview).mockRejectedValue(new ApiError(status));
      renderApp(reviewPath);
      const { score, text, submit } = await form();
      fireEvent.change(score, { target: { value: '9' } });
      fireEvent.change(text, { target: { value: 'Lovely' } });
      fireEvent.click(submit);

      expect(await screen.findByRole('alert')).toHaveTextContent(message);
      expect(score).toHaveValue('9');
      expect(text).toHaveValue('Lovely');
      expect(
        screen.getByRole('button', { name: 'Submit review' }),
      ).toBeEnabled();
    },
  );

  it('shows "not found" for a restaurant that does not exist', async () => {
    vi.mocked(getRestaurant).mockRejectedValue(new ApiError(404));
    renderApp('/dishes/1/restaurants/99/review');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This page doesn’t exist.',
    );
  });

  describe('Cancel', () => {
    function renderFrom(previous: string) {
      render(
        <MemoryRouter initialEntries={[previous, reviewPath]} initialIndex={1}>
          <DishesProvider>
            <AppRoutes />
          </DishesProvider>
        </MemoryRouter>,
      );
    }

    it('returns to the previous screen', async () => {
      renderFrom('/dishes/2');
      await form();
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(
        await screen.findByRole('heading', { level: 2, name: 'Lahmacun' }),
      ).toBeInTheDocument();
    });

    it('asks before discarding entered input', async () => {
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
      renderFrom('/dishes/2');
      const { score } = await form();
      fireEvent.change(score, { target: { value: '9' } });

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(confirm).toHaveBeenCalledWith('Discard your review?');
      expect(score).toBeInTheDocument();

      confirm.mockReturnValue(true);
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(
        await screen.findByRole('heading', { level: 2, name: 'Lahmacun' }),
      ).toBeInTheDocument();
    });

    it('goes to the rankings when opened directly', async () => {
      renderApp(reviewPath);
      await form();
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: 'Biang Biang Noodles',
        }),
      ).toBeInTheDocument();
    });
  });
});
