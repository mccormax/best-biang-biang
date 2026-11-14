import { Router } from 'express';
import type { Store } from '../repositories/store.js';
import {
  getOrCreateRestaurant,
  getRestaurant,
  searchRestaurants,
} from '../services/restaurants.js';
import type { RestaurantInput } from '../types/api.js';
import { idParam, limitParam, queryParam } from './params.js';

export function restaurantsRouter(store: Store) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json({
      items: searchRestaurants(store, queryParam(req, 'q'), limitParam(req)),
    });
  });

  // Get-or-create: 201 for a new restaurant, 200 for an existing match (ADR-008).
  router.post('/', (req, res) => {
    const { restaurant, created } = getOrCreateRestaurant(
      store,
      req.body as RestaurantInput,
    );
    res.status(created ? 201 : 200).json(restaurant);
  });

  router.get('/:restaurant_id', (req, res) => {
    res.json(getRestaurant(store, idParam(req, 'restaurant_id')));
  });

  return router;
}
