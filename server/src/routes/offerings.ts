import { Router } from 'express';
import type { Store } from '../repositories/store.js';
import { getOffering } from '../services/offerings.js';
import { idParam } from './params.js';

export function offeringsRouter(store: Store) {
  const router = Router();

  router.get('/:offering_id', (req, res) => {
    res.json(getOffering(store, idParam(req, 'offering_id')));
  });

  return router;
}
