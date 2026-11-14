import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { getDishes, getDishOfferings } from '../api/dishes';
import { ApiError } from '../api/http';
import { getOffering } from '../api/offerings';
import { getRestaurant } from '../api/restaurants';
import { createReview } from '../api/reviews';
import { DishesProvider } from '../components/DishesProvider';
import { dishes, offerings, spree } from '../testUtils';
import { AUTO_ADVANCE_MS } from './ReviewScorePage';

vi.mock('../api/dishes');
vi.mock('../api/offerings');
vi.mock('../api/restaurants');
vi.mock('../api/reviews');

const scorePath = '/dishes/1/restaurants/1/review';
const detailsPath = (score: number | string) =>
  `${scorePath}/details?score=${score}`;

/** Renders the app with a history; the last entry is the current screen. */
function renderAt(...entries: string[]) {
  render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <DishesProvider>
        <AppRoutes />
      </DishesProvider>
    </MemoryRouter>,
  );
}

async function scoreStep() {
  await screen.findByRole('heading', {
    name: 'How was the Biang Biang Noodles?',
  });
  return screen.getByRole('slider', {
    name: 'How was the Biang Biang Noodles?',
  });
}

async function detailsStep() {
  await screen.findByRole('button', { name: 'Submit review' });
  return screen.getByRole('textbox');
}

function slideTo(slider: HTMLElement, score: number) {
  fireEvent.pointerDown(slider);
  fireEvent.change(slider, { target: { value: String(score) } });
}

const sleep = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));

describe('review flow', () => {
  beforeEach(() => {
    vi.mocked(getDishes).mockResolvedValue(dishes);
    vi.mocked(getDishOfferings).mockResolvedValue(offerings);
    vi.mocked(getRestaurant).mockResolvedValue(spree);
    vi.mocked(getOffering).mockResolvedValue({
      ...offerings[0],
      dish: dishes[0],
      reviews: [],
    });
    vi.mocked(createReview).mockResolvedValue({
      id: 99,
      score: 8,
      created_at: '2026-11-13T12:00:00Z',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('S4 Review: score', () => {
    it('asks about the dish only, with no score chosen yet', async () => {
      renderAt(scorePath);
      const slider = await scoreStep();

      expect(getRestaurant).toHaveBeenCalledWith(1, expect.any(AbortSignal));
      expect(
        screen.getByText('at Spree Hand-Pull Kitchen, Kantstraße 88'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Just the dish: not the service, price or wait.'),
      ).toBeInTheDocument();
      expect(slider).toHaveAttribute('aria-valuetext', 'Slide to score');
      expect(slider).toHaveAttribute('min', '1');
      expect(slider).toHaveAttribute('max', '11');
      expect(screen.getByText('Slide to score')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    });

    it('shows the score and its label as the slider moves', async () => {
      renderAt(scorePath);
      const slider = await scoreStep();
      slideTo(slider, 8);

      expect(slider).toHaveAttribute('aria-valuetext', '8, Properly good');
      expect(screen.getByText('Properly good')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    });

    it('releasing sets the score, bursts, then opens S5', async () => {
      renderAt(scorePath);
      const slider = await scoreStep();
      slideTo(slider, 11);
      fireEvent.pointerUp(slider);

      expect(document.querySelector('.burst--double')).not.toBeNull();
      expect(
        await screen.findByRole(
          'button',
          { name: 'Submit review' },
          { timeout: AUTO_ADVANCE_MS + 1000 },
        ),
      ).toBeInTheDocument();
      expect(screen.getByText('Biáng biáng!!')).toBeInTheDocument();
    });

    it('touching the slider again cancels the move to S5', async () => {
      renderAt(scorePath);
      const slider = await scoreStep();
      slideTo(slider, 8);
      fireEvent.pointerUp(slider);
      fireEvent.pointerDown(slider);

      await sleep(AUTO_ADVANCE_MS + 200);
      expect(screen.getByRole('slider')).toBeInTheDocument();
    });

    it('"Next" opens S5 straight away, with the burst there', async () => {
      renderAt(scorePath);
      const slider = await scoreStep();
      slideTo(slider, 4);
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));

      await detailsStep();
      expect(screen.getByText('Meh, with extra chili')).toBeInTheDocument();
      expect(document.querySelector('.burst--puff')).not.toBeNull();
    });

    it('Cancel asks first once a score is chosen, then goes back', async () => {
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
      renderAt('/offerings/10', scorePath);
      const slider = await scoreStep();
      slideTo(slider, 8);

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(confirm).toHaveBeenCalledWith('Discard your review?');
      expect(screen.getByRole('slider')).toBeInTheDocument();

      confirm.mockReturnValue(true);
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(
        await screen.findByRole('heading', { name: 'Spree Hand-Pull Kitchen' }),
      ).toBeInTheDocument();
    });

    it('shows "not found" for a restaurant that does not exist', async () => {
      vi.mocked(getRestaurant).mockRejectedValue(new ApiError(404));
      renderAt('/dishes/1/restaurants/99/review');
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'This page doesn’t exist.',
      );
    });
  });

  describe('S5 Review: details', () => {
    it('submits and returns to the rankings with a confirmation', async () => {
      renderAt(detailsPath(8));
      const text = await detailsStep();
      expect(screen.getByLabelText('Anything to add? (optional)')).toBe(text);
      expect(screen.getByText('Properly good')).toBeInTheDocument();
      fireEvent.change(text, { target: { value: '  Great chew.  ' } });
      fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));

      expect(
        screen.getByRole('button', { name: 'Submitting…' }),
      ).toBeDisabled();
      expect(
        await screen.findByText('Bang! Review added.'),
      ).toBeInTheDocument();
      expect(createReview).toHaveBeenCalledWith(1, {
        restaurant_id: 1,
        score: 8,
        text: 'Great chew.',
      });
    });

    it('leaves out empty text for scores of 4 and above', async () => {
      renderAt(detailsPath(4));
      await detailsStep();
      fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));
      await screen.findByText('Bang! Review added.');
      expect(createReview).toHaveBeenCalledWith(1, {
        restaurant_id: 1,
        score: 4,
      });
    });

    it('requires text saying what was wrong for scores of 1 to 3', async () => {
      renderAt(detailsPath(3));
      const text = await detailsStep();
      expect(screen.getByLabelText('What was wrong with the dish?')).toBe(text);
      expect(
        screen.getByText(/Was it the service, not the dish\?/),
      ).toBeInTheDocument();

      fireEvent.change(text, { target: { value: '   ' } });
      fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));
      expect(text).toHaveAccessibleDescription(
        expect.stringContaining('Tell us what was wrong with the dish.'),
      );
      expect(text).toHaveFocus();
      expect(createReview).not.toHaveBeenCalled();
    });

    it('counts characters in the text', async () => {
      renderAt(detailsPath(8));
      const text = await detailsStep();
      expect(screen.getByText('0 / 2000')).toBeInTheDocument();
      fireEvent.change(text, { target: { value: 'Great' } });
      expect(text).toHaveAccessibleDescription('5 / 2000');
      expect(text).toHaveAttribute('maxLength', '2000');
    });

    it.each([
      [400, 'Couldn’t save. Please check your input and try again.'],
      [500, 'Something went wrong. Please try again.'],
      [0, 'Something went wrong. Please try again.'],
      [404, 'This page doesn’t exist.'],
    ])(
      'keeps the text when submitting fails with %i',
      async (status, message) => {
        vi.mocked(createReview).mockRejectedValue(new ApiError(status));
        renderAt(detailsPath(9));
        const text = await detailsStep();
        fireEvent.change(text, { target: { value: 'Lovely' } });
        fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));

        expect(await screen.findByRole('alert')).toHaveTextContent(message);
        expect(text).toHaveValue('Lovely');
        expect(
          screen.getByRole('button', { name: 'Submit review' }),
        ).toBeEnabled();
      },
    );

    it.each(['12', '0', '8.5', 'abc'])(
      'shows S4 for an invalid score in the URL (%s)',
      async (score) => {
        renderAt(detailsPath(score));
        expect(await scoreStep()).toHaveAttribute(
          'aria-valuetext',
          'Slide to score',
        );
      },
    );

    it('"Change score" returns to S4 with the score selected', async () => {
      renderAt('/offerings/10', scorePath);
      slideTo(await scoreStep(), 9);
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
      await detailsStep();

      fireEvent.click(screen.getByRole('button', { name: '‹ Change score' }));
      expect(await scoreStep()).toHaveAttribute(
        'aria-valuetext',
        '9, Dreaming about it',
      );
    });

    it('"Change score" works when S5 was opened directly', async () => {
      renderAt(detailsPath(7));
      await detailsStep();
      fireEvent.click(screen.getByRole('button', { name: '‹ Change score' }));
      expect(await scoreStep()).toHaveAttribute(
        'aria-valuetext',
        '7, Would order again',
      );
    });

    it('Cancel returns to where the review started, asking about text', async () => {
      const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
      renderAt('/offerings/10', scorePath);
      slideTo(await scoreStep(), 8);
      fireEvent.click(screen.getByRole('button', { name: 'Next' }));
      const text = await detailsStep();
      fireEvent.change(text, { target: { value: 'Hmm' } });

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(confirm).toHaveBeenCalledWith('Discard your review?');
      expect(
        await screen.findByRole('heading', { name: 'Spree Hand-Pull Kitchen' }),
      ).toBeInTheDocument();
    });
  });
});
