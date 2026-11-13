import { fileURLToPath } from 'node:url';
import express from 'express';
import * as OpenApiValidator from 'express-openapi-validator';
import { errorHandler, unhandledApiRequest } from './middleware/errors.js';
import { seed } from './db/seed.js';
import { createStore } from './repositories/store.js';
import type { Store } from './repositories/store.js';
import { dishesRouter } from './routes/dishes.js';
import { healthRouter } from './routes/health.js';
import { offeringsRouter } from './routes/offerings.js';
import { restaurantsRouter } from './routes/restaurants.js';

/** The API contract: the single source of truth for requests and responses. */
export const apiSpecPath = fileURLToPath(
  new URL('../../docs/openapi.yaml', import.meta.url),
);

export interface AppOptions {
  /**
   * Check every response against the contract and turn violations into 500s.
   * On by default outside production, so drift from the contract shows up in
   * development and tests.
   */
  validateResponses?: boolean;
  /** Where data is kept. Defaults to a fresh in-memory store of the seed data. */
  store?: Store;
}

export function createApp({
  validateResponses = process.env.NODE_ENV !== 'production',
  store = createStore(seed),
}: AppOptions = {}) {
  const app = express();

  app.use(express.json());

  // Rejects requests that don't match docs/openapi.yaml (unknown path, wrong
  // method, invalid parameters or body) before they reach a route handler.
  app.use(
    OpenApiValidator.middleware({
      apiSpec: apiSpecPath,
      validateRequests: true,
      validateResponses,
    }),
  );

  app.use('/api/health', healthRouter);
  app.use('/api/dishes', dishesRouter(store));
  app.use('/api/restaurants', restaurantsRouter(store));
  app.use('/api/offerings', offeringsRouter(store));

  app.use('/api', unhandledApiRequest);
  app.use(errorHandler);

  return app;
}
