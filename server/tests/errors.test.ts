import express from 'express';
import request from 'supertest';
import type { Response } from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { errorHandler } from '../src/middleware/errors.js';

const app = createApp();

/** Asserts an RFC 9457 Problem response with the given status. */
function expectProblem(res: Response, status: number, title: string) {
  expect(res.status).toBe(status);
  expect(res.headers['content-type']).toMatch(/^application\/problem\+json/);
  expect(res.body).toMatchObject({ title, status });
  expect(typeof res.body.detail).toBe('string');
}

describe('API errors (Problem JSON)', () => {
  it('404 for a path that is not in the contract', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expectProblem(res, 404, 'Not Found');
  });

  it('405 for a method the contract does not define on a path', async () => {
    const res = await request(app).delete('/api/health');
    expectProblem(res, 405, 'Method Not Allowed');
  });

  it('400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .set('Content-Type', 'application/json')
      .send('{"score": ');
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toBe('Request body is not valid JSON.');
  });

  it('500 without internal details for unexpected errors', async () => {
    // A minimal app with a failing route, using the real error handler.
    const failing = express()
      .get('/boom', () => {
        throw new Error('database password is hunter2');
      })
      .use(errorHandler);
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const res = await request(failing).get('/boom');

    expectProblem(res, 500, 'Internal Server Error');
    expect(res.body.detail).toBe('An unexpected error occurred.');
    expect(res.text).not.toContain('hunter2');
    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe('request validation against docs/openapi.yaml', () => {
  it('rejects a path parameter of the wrong type', async () => {
    const res = await request(app).get('/api/dishes/abc/offerings');
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toMatch(/dish_id/);
  });

  it('rejects a review score above 10', async () => {
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 1, score: 11 });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toMatch(/score/);
  });

  it('rejects a review without a score', async () => {
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 1, text: 'Lovely noodles' });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toMatch(/score/);
  });

  it('rejects a review without a restaurant_id', async () => {
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ score: 8 });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toMatch(/restaurant_id/);
  });

  it('rejects a restaurant without an address', async () => {
    const res = await request(app)
      .post('/api/restaurants')
      .send({ name: "Xi'an Taste" });
    expectProblem(res, 400, 'Bad Request');
    expect(res.body.detail).toMatch(/address/);
  });

  it('rejects a search query longer than the contract allows', async () => {
    const res = await request(app)
      .get('/api/dishes')
      .query({ q: 'x'.repeat(101) });
    expectProblem(res, 400, 'Bad Request');
  });
});

describe('operations in the contract but not implemented yet', () => {
  it.each([
    ['GET', '/api/dishes'],
    ['GET', '/api/dishes/1/offerings'],
    ['GET', '/api/restaurants'],
    ['GET', '/api/offerings/1'],
  ])('%s %s responds 501', async (method, path) => {
    const res = await request(app)[method.toLowerCase() as 'get'](path);
    expectProblem(res, 501, 'Not Implemented');
  });

  it('POST a valid review responds 501', async () => {
    const res = await request(app)
      .post('/api/dishes/1/reviews')
      .send({ restaurant_id: 1, score: 8.5, text: 'Great' });
    expectProblem(res, 501, 'Not Implemented');
  });

  it('POST a valid restaurant responds 501', async () => {
    const res = await request(app)
      .post('/api/restaurants')
      .send({ name: "Xi'an Taste", address: 'Kantstraße 12, 10623 Berlin' });
    expectProblem(res, 501, 'Not Implemented');
  });
});
