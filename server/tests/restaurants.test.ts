import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createTestApp, expectProblem } from './helpers.js';

const xianTaste = {
  name: "Xi'an Taste",
  address: 'Kantstraße 12, 10623 Berlin',
};

describe('GET /api/restaurants', () => {
  const { app } = createTestApp();

  it('returns all restaurants, ordered by name', async () => {
    const res = await request(app).get('/api/restaurants');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(10);
    expect(res.body.items[0].name).toBe('Alpenstube Prenzlauer Berg');
  });

  it('returns at most `limit` restaurants', async () => {
    const res = await request(app).get('/api/restaurants').query({ limit: 3 });
    expect(res.body.items.map((r: { name: string }) => r.name)).toEqual([
      'Alpenstube Prenzlauer Berg',
      'Brücken-Imbiss',
      'Hasenheide Grill',
    ]);
  });

  it('returns 10 restaurants by default', async () => {
    const { app: bigger } = createTestApp();
    await request(bigger)
      .post('/api/restaurants')
      .send({ name: 'Zur Letzten Instanz', address: 'Waisenstraße 14' });
    const res = await request(bigger).get('/api/restaurants');
    expect(res.body.items).toHaveLength(10);
    expect(res.body.items.at(-1).name).not.toBe('Zur Letzten Instanz');
  });

  it('filters by name under the text matching rules', async () => {
    const res = await request(app)
      .get('/api/restaurants')
      .query({ q: 'brucken imbiss' });
    expect(res.body.items).toEqual([
      {
        id: 5,
        name: 'Brücken-Imbiss',
        address: 'Warschauer Straße 6, 10243 Berlin',
      },
    ]);
  });
});

describe('GET /api/restaurants/{restaurant_id}', () => {
  const { app } = createTestApp();

  it('returns the restaurant', async () => {
    const res = await request(app).get('/api/restaurants/2');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: 2,
      name: 'Spree Hand-Pull Kitchen',
      address: 'Kantstraße 88, 10627 Berlin',
    });
  });

  it('404 for an unknown restaurant', async () => {
    const res = await request(app).get('/api/restaurants/999');
    expectProblem(res, 404, 'Not Found');
    expect(res.body.detail).toBe('Restaurant 999 does not exist.');
  });
});

describe('POST /api/restaurants (get-or-create)', () => {
  it('creates a new restaurant with 201, findable by search', async () => {
    const { app } = createTestApp();
    const res = await request(app).post('/api/restaurants').send(xianTaste);
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 11, ...xianTaste });

    const search = await request(app)
      .get('/api/restaurants')
      .query({ q: 'xian' });
    expect(search.body.items).toEqual([res.body]);
  });

  it('returns the existing restaurant with 200 for a normalized match', async () => {
    const { app } = createTestApp();
    const created = await request(app).post('/api/restaurants').send(xianTaste);

    const duplicate = await request(app)
      .post('/api/restaurants')
      .send({ name: 'XIAN taste', address: 'Kantstrasse 12 10623 Berlin' });
    expect(duplicate.status).toBe(200);
    expect(duplicate.body).toEqual(created.body);
  });

  it('treats the same name at a different address as a new restaurant', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/restaurants')
      .send({ name: 'Red Lantern Noodle Bar', address: 'Kastanienallee 5' });
    expect(res.status).toBe(201);
    expect(res.body.id).not.toBe(1);
  });

  it('trims surrounding whitespace', async () => {
    const { app } = createTestApp();
    const res = await request(app)
      .post('/api/restaurants')
      .send({ name: '  Xi’an Taste ', address: ' Kantstraße 12 ' });
    expect(res.body).toMatchObject({
      name: 'Xi’an Taste',
      address: 'Kantstraße 12',
    });
  });

  it('rejects a name or address without letters or digits', async () => {
    const { app } = createTestApp();
    const name = await request(app)
      .post('/api/restaurants')
      .send({ name: ' - ', address: 'Kantstraße 12' });
    expectProblem(name, 400, 'Bad Request');
    expect(name.body.detail).toMatch(/name/);

    const address = await request(app)
      .post('/api/restaurants')
      .send({ name: 'Xi’an Taste', address: '   ' });
    expectProblem(address, 400, 'Bad Request');
    expect(address.body.detail).toMatch(/address/);
  });
});
