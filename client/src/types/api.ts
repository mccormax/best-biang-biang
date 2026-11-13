// Short names for the API types generated from docs/openapi.yaml.
// Edit the contract and run `npm run generate:api`; never edit api.gen.ts.
import type { components } from './api.gen';

type Schemas = components['schemas'];

export type Dish = Schemas['Dish'];
export type DishList = Schemas['DishList'];
export type Restaurant = Schemas['Restaurant'];
export type OfferingSummary = Schemas['OfferingSummary'];
export type OfferingSummaryList = Schemas['OfferingSummaryList'];
