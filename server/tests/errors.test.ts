import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { errorHandler, unhandledApiRequest } from '../src/middleware/errors.js';
import { expectProblem } from './helpers.js';

const app = createApp();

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

describe('operations in the contract but not implemented', () => {
  it('respond 501', async () => {
    // Every operation is implemented now, so simulate a request the
    // validator matched to the contract but no route handled.
    const unimplemented = express()
      .use((req, _res, next) => {
        Object.assign(req, { openapi: {} });
        next();
      })
      .use(unhandledApiRequest);

    const res = await request(unimplemented).get('/api/coming-soon');
    expectProblem(res, 501, 'Not Implemented');
  });
});
