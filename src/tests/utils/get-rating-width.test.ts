import {expect, it} from 'vitest';
import {getRatingWidth} from '@/utils/get-rating-width';

it.each([
  [0, '0%'],
  [1.2, '20%'],
  [2.6, '60%'],
  [3.4, '60%'],
  [4.49, '80%'],
  [4.5, '100%'],
  [5, '100%'],
] as const)('converts rating %s to a star width of %s', (rating, width) => {
  expect(getRatingWidth(rating)).toBe(width);
});
