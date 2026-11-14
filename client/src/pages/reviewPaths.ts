// URLs of the review steps (UI.md §2).

export function scoreStepPath(dishId: number, restaurantId: number) {
  return `/dishes/${dishId}/restaurants/${restaurantId}/review`;
}

export function detailsStepPath(
  dishId: number,
  restaurantId: number,
  score: number,
) {
  return `${scoreStepPath(dishId, restaurantId)}/details?score=${score}`;
}
