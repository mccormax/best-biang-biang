import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp, expectProblem } from './helpers.js';

describe('GET /api/offerings/{offering_id}', () => {
  const { app } = createTestApp();

  it('returns the offering with its dish, restaurant and reviews', async () => {
    const res = await request(app).get('/api/offerings/2');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: 2,
      dish: { id: 1, name: 'Biang Biang Noodles' },
      restaurant: { id: 1, name: 'Red Lantern Noodle Bar' },
      median_score: 8,
      review_count: 6,
    });
    expect(res.body.mean_score).toBe(8.5);
    expect(res.body.score_distribution).toHaveLength(11);
  });

  it('lists reviews newest first, omitting missing text', async () => {
    const res = await request(app).get('/api/offerings/2');
    const dates = res.body.reviews.map(
      (review: { created_at: string }) => review.created_at,
    );
    expect(dates).toEqual([...dates].sort().reverse());
    expect(res.body.reviews[1]).toEqual({
      id: 9,
      score: 9,
      created_at: '2026-10-30T12:00:00Z',
    });
  });

  it('has no reviews and null scores when unrated', async () => {
    const res = await request(app).get('/api/offerings/5');
    expect(res.body).toMatchObject({
      mean_score: null,
      median_score: null,
      review_count: 0,
      reviews: [],
    });
  });

  it('404 for an unknown offering', async () => {
    const res = await request(app).get('/api/offerings/999');
    expectProblem(res, 404, 'Not Found');
  });
});
