const MAX_STARS = 5;
const FULL_PERCENT = 100;

export function getRatingWidth(rating: number) {
  return `${Math.round(rating) * FULL_PERCENT / MAX_STARS}%`;
}
