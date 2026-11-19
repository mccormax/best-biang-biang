import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp, expectProblem } from './helpers.js';

describe('POST /api/dishes/{dish_id}/reviews', () => {
  it('adds a review to an existing offering', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 4, score: 10, text: 'Even better this time.' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      score: 10,
      text: 'Even better this time.',
    });
    expect(new Date(res.body.created_at).getTime()).not.toBeNaN();

    // Silk Road had 2 reviews (9, 8); with a third it is ranked.
    const offering = await request(app).get('/api/offerings/3');
    expect(offering.body).toMatchObject({ review_count: 3, median_score: 9 });
    expect(offering.body.reviews[0]).toEqual(res.body);

    // Median 9 like Spree, but Spree's mean is higher, so Silk Road is second.
    const ranking = await request(app).get('/api/dishes/1/offerings');
    expect(ranking.body.items.map((o: { id: number }) => o.id).indexOf(3)).toBe(
      1,
    );
  });

  it('accepts 11, biáng biáng', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 2, score: 11 });
    expect(res.status).toBe(201);
  });

  it('creates the offering when the restaurant does not offer the dish yet', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/7/reviews')
      .send({ restaurant_id: 6, score: 8 });
    expect(res.status).toBe(201);
    expect(res.body).not.toHaveProperty('text');

    const offerings = await request(app).get('/api/dishes/7/offerings');
    expect(offerings.body.items).toEqual([
      expect.objectContaining({
        restaurant: expect.objectContaining({ id: 6 }),
        median_score: 8,
        review_count: 1,
      }),
    ]);
  });

  it.each([0, 12, 8.5])('400 for score %s', async (score) => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 1, score, text: 'Something' });
    expectProblem(res, 400, 'Bad Request');
  });

  it.each([
    [1, undefined],
    [3, ''],
    [2, '   '],
  ])(
    '400 for score %i without text saying what was wrong',
    async (score, text) => {
      const { app } = createTestApp();
      const res = await request(app)
        .post('/api/dishes/7/reviews')
        .send({ restaurant_id: 1, score, ...(text !== undefined && { text }) });
      expectProblem(res, 400, 'Bad Request');
      expect(res.body.detail).toMatch(/what was wrong/);
      // No offering is left behind by a failed review (ARCHITECTURE §8).
      const offerings = await request(app).get('/api/dishes/7/offerings');
      expect(offerings.body.items).toEqual([]);
    },
  );

  it('accepts a low score with text', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 1, score: 2, text: 'Cold and gluey.' });
    expect(res.status).toBe(201);
  });

  it('404 for an unknown dish', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/99/reviews')
      .send({ restaurant_id: 1, score: 8 });
    expectProblem(res, 404, 'Not Found');
  });

  it('400 for an unknown restaurant, creating nothing', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/7/reviews')
      .send({ restaurant_id: 999, score: 8 });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toBe('Restaurant 999 does not exist.');
    const offerings = await request(app).get('/api/dishes/7/offerings');
    expect(offerings.body.items).toEqual([]);
  });
});
