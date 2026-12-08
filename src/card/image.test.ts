import { expect, test } from 'vitest';
import { acceptImageType, fitWithin } from './image';

test('acceptImageType', () => {
  expect(acceptImageType('image/jpeg')).toBe(true); expect(acceptImageType('image/png')).toBe(true);
  expect(acceptImageType('image/webp')).toBe(true); expect(acceptImageType('image/heic')).toBe(false);
  expect(acceptImageType('application/pdf')).toBe(false);
});
test('fitWithin', () => {
  expect(fitWithin(6000, 4000)).toEqual({ w: 2500, h: 1667 });
  expect(fitWithin(4000, 6000)).toEqual({ w: 1667, h: 2500 });
  expect(fitWithin(800, 600)).toEqual({ w: 800, h: 600 });
});
