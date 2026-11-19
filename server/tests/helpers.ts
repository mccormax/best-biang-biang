import type { Response } from 'supertest';
import { beforeEach, expect } from 'vitest';
import { createApp } from '../src/app.js';
import { seed } from '../src/db/seed.js';
import { createStore } from '../src/repositories/store.js';

/**
 * Set API_BASE_URL (for example http://localhost:8080) to run the suite over
 * HTTP against another implementation of the contract instead of in process.
 * That server must reset its data to the seed on `POST /test/reset`, which is
 * called before every test, so run the files one at a time:
 *
 *   API_BASE_URL=http://localhost:8080 npx vitest run --no-file-parallelism
 *
 * Responses are then not validated against the contract, since that happens
 * inside the Express app.
 */
export const apiBaseUrl = process.env.API_BASE_URL;

if (apiBaseUrl) {
  beforeEach(async () => {
    const res = await fetch(new URL('/test/reset', apiBaseUrl), {
      method: 'POST',
    });
    if (!res.ok)
      throw new Error(`Resetting ${apiBaseUrl} failed: ${res.status}`);
  });
}

/**
 * An app with its own fresh copy of the seed data, so tests that write can't
 * affect each other. Responses are validated against the contract. With
 * API_BASE_URL set, the URL of that server instead.
 */
export function createTestApp() {
  if (apiBaseUrl) return { app: apiBaseUrl };
  const store = createStore(seed);
  return { app: createApp({ store, validateResponses: true }) };
}

/** Asserts an RFC 9457 Problem response with the given status. */
export function expectProblem(res: Response, status: number, title: string) {
  expect(res.status).toBe(status);
  expect(res.headers['content-type']).toMatch(/^application\/problem\+json/);
  expect(res.body).toMatchObject({ title, status });
  expect(typeof res.body.detail).toBe('string');
}
