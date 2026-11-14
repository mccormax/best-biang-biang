import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp, expectProblem } from './helpers.js';

const names = (items: { name: string }[]) => items.map((item) => item.name);

describe('GET /api/dishes', () => {
  const { app } = createTestApp();

  it('returns all dishes, ordered by name', async () => {
    const res = await request(app).get('/api/dishes');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(10);
    expect(names(res.body.items).slice(0, 4)).toEqual([
      'Biang Biang Noodles',
      'Currywurst',
      'Dan Dan Noodles',
      'Döner Kebab',
    ]);
  });

  it('filters by name under the text matching rules', async () => {
    const noodles = await request(app)
      .get('/api/dishes')
      .query({ q: 'NOODLE' });
    expect(names(noodles.body.items)).toEqual([
      'Biang Biang Noodles',
      'Dan Dan Noodles',
    ]);

    const doner = await request(app).get('/api/dishes').query({ q: 'doner-k' });
    expect(names(doner.body.items)).toEqual(['Döner Kebab']);
  });

  it('omits a missing description', async () => {
    const res = await request(app).get('/api/dishes').query({ q: 'spätzle' });
    expect(res.body.items).toEqual([{ id: 5, name: 'Käsespätzle' }]);
  });
});

describe('GET /api/dishes/{dish_id}/offerings', () => {
  const { app } = createTestApp();

  it('ranks offerings in groups: ranked, too few reviews, unrated', async () => {
    const res = await request(app).get('/api/dishes/1/offerings');
    expect(res.status).toBe(200);
    expect(
      res.body.items.map(
        (o: {
          restaurant: { name: string };
          median_score: number | null;
          review_count: number;
        }) => [o.restaurant.name, o.median_score, o.review_count],
      ),
    ).toEqual([
      ['Spree Hand-Pull Kitchen', 9, 7],
      ['Red Lantern Noodle Bar', 8, 6], // mean 8.5
      ['Neukölln Noodle Club', 8, 4], // mean 7
      ['Silk Road Canteen', 8, 2], // not enough reviews to rank
      ['Wedding Pho Corner', null, 0],
    ]);
  });

  it('returns the score summary of each offering', async () => {
    const res = await request(app).get('/api/dishes/1/offerings');
    const spree = res.body.items[0];
    expect(spree.mean_score).toBeCloseTo(67 / 7, 10);
    expect(spree.score_distribution[10]).toEqual({ score: 11, count: 2 });
    expect(res.body.items[4]).toMatchObject({
      mean_score: null,
      median_score: null,
    });
  });

  it('returns at most `limit` offerings, keeping the best', async () => {
    const res = await request(app)
      .get('/api/dishes/1/offerings')
      .query({ limit: 2 });
    expect(
      res.body.items.map(
        (o: { restaurant: { name: string } }) => o.restaurant.name,
      ),
    ).toEqual(['Spree Hand-Pull Kitchen', 'Red Lantern Noodle Bar']);
  });

  it.each([0, 51, 'ten'])('400 for limit=%s', async (limit) => {
    const res = await request(app)
      .get('/api/dishes/1/offerings')
      .query({ limit });
    expectProblem(res, 400, 'Bad Request');
  });

  it('returns an empty list for a dish nobody serves', async () => {
    const res = await request(app).get('/api/dishes/7/offerings');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [] });
  });

  it('404 for an unknown dish', async () => {
    const res = await request(app).get('/api/dishes/99/offerings');
    expectProblem(res, 404, 'Not Found');
    expect(res.body.detail).toBe('Dish 99 does not exist.');
  });
});
