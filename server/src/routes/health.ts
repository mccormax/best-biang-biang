import { Router } from 'express';

export const healthRouter = Router();

// The status code is the answer: 204 means the API is up (no body needed).
healthRouter.get('/', (_req, res) => {
  res.status(204).end();
});
