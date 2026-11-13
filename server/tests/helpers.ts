import type { Response } from 'supertest';
import { expect } from 'vitest';
import { createApp } from '../src/app.js';
import { seed } from '../src/db/seed.js';
import { createStore } from '../src/repositories/store.js';

/**
 * An app with its own fresh copy of the seed data, so tests that write can't
 * affect each other. Responses are validated against the contract.
 */
export function createTestApp() {
  const store = createStore(seed);
  return { app: createApp({ store, validateResponses: true }), store };
}

/** Asserts an RFC 9457 Problem response with the given status. */
export function expectProblem(res: Response, status: number, title: string) {
  expect(res.status).toBe(status);
  expect(res.headers['content-type']).toMatch(/^application\/problem\+json/);
  expect(res.body).toMatchObject({ title, status });
  expect(typeof res.body.detail).toBe('string');
}
