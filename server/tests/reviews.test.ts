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

    const offering = await request(app).get('/api/offerings/3');
    expect(offering.body).toMatchObject({ review_count: 3, average_score: 9 });
    expect(offering.body.reviews[0]).toEqual(res.body);
  });

  it('creates the offering when the restaurant does not offer the dish yet', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/7/reviews')
      .send({ restaurant_id: 6, score: 8.5 });
    expect(res.status).toBe(201);
    expect(res.body).not.toHaveProperty('text');

    const offerings = await request(app).get('/api/dishes/7/offerings');
    expect(offerings.body.items).toEqual([
      expect.objectContaining({
        restaurant: expect.objectContaining({ id: 6 }),
        average_score: 8.5,
        review_count: 1,
      }),
    ]);
  });

  it('404 for an unknown dish', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/99/reviews')
      .send({ restaurant_id: 1, score: 8 });
    expectProblem(res, 404, 'Not Found');
  });

  it('400 for an unknown restaurant, creating nothing', async () => {
    const { app, store } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/7/reviews')
      .send({ restaurant_id: 999, score: 8 });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toBe('Restaurant 999 does not exist.');
    expect(store.listOfferingsForDish(7)).toEqual([]);
  });

  it('400 for a score with more than one decimal place, creating nothing', async () => {
    const { app, store } = createTestApp();
    const res = await request(app)
      .post('/api/dishes/7/reviews')
      .send({ restaurant_id: 1, score: 8.55 });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toMatch(/one decimal place/);
    // No offering is left behind by a failed review (ARCHITECTURE §8).
    expect(store.listOfferingsForDish(7)).toEqual([]);
  });
});
