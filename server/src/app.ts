import { fileURLToPath } from 'node:url';
import express from 'express';
import * as OpenApiValidator from 'express-openapi-validator';
import { errorHandler, unhandledApiRequest } from './middleware/errors.js';
import { healthRouter } from './routes/health.js';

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
}

export function createApp({
  validateResponses = process.env.NODE_ENV !== 'production',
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

  app.use('/api', unhandledApiRequest);
  app.use(errorHandler);

  return app;
}
