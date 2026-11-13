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

  it('ranks offerings, breaking ties by review count, unrated last', async () => {
    const res = await request(app).get('/api/dishes/1/offerings');
    expect(res.status).toBe(200);
    expect(
      res.body.items.map(
        (o: { restaurant: { name: string }; average_score: number | null }) => [
          o.restaurant.name,
          o.average_score,
        ],
      ),
    ).toEqual([
      ['Spree Hand-Pull Kitchen', 9.1],
      ['Red Lantern Noodle Bar', 8.5], // 4 reviews
      ['Silk Road Canteen', 8.5], // 2 reviews
      ['Neukölln Noodle Club', 7],
      ['Wedding Pho Corner', null],
    ]);
    expect(res.body.items[4].review_count).toBe(0);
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
