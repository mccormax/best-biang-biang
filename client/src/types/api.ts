import type { components } from './api.gen';

type Schemas = components['schemas'];

// Short names for the contract's schemas (generated from docs/openapi.yaml).
export type Dish = Schemas['Dish'];
export type DishList = Schemas['DishList'];
export type Restaurant = Schemas['Restaurant'];
export type RestaurantList = Schemas['RestaurantList'];
export type RestaurantInput = Schemas['RestaurantInput'];
export type OfferingSummary = Schemas['OfferingSummary'];
export type OfferingSummaryList = Schemas['OfferingSummaryList'];
export type Offering = Schemas['Offering'];
export type Review = Schemas['Review'];
export type ReviewInput = Schemas['ReviewInput'];
