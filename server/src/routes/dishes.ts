import { Router } from 'express';
import type { Store } from '../repositories/store.js';
import { listRankedOfferings, searchDishes } from '../services/offerings.js';
import { createReview } from '../services/reviews.js';
import type { ReviewInput } from '../types/api.js';
import { idParam, limitParam, queryParam } from './params.js';

export function dishesRouter(store: Store) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json({ items: searchDishes(store, queryParam(req, 'q')) });
  });

  router.get('/:dish_id/offerings', (req, res) => {
    res.json({
      items: listRankedOfferings(
        store,
        idParam(req, 'dish_id'),
        limitParam(req),
      ),
    });
  });

  router.post('/:dish_id/reviews', (req, res) => {
    const review = createReview(
      store,
      idParam(req, 'dish_id'),
      req.body as ReviewInput,
    );
    res.status(201).json(review);
  });

  return router;
}
