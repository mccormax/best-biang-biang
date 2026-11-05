// Shapes match the API contract in docs/ARCHITECTURE.md §6.

export interface Dish {
  id: number;
  name: string;
  description: string | null;
}

export interface Restaurant {
  id: number;
  name: string;
  address: string | null;
}

export interface DishOffering {
  id: number;
  restaurant: Restaurant;
  /** null when the offering has no reviews yet. */
  averageScore: number | null;
  reviewCount: number;
}
