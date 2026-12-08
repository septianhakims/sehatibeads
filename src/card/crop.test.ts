import { expect, test } from 'vitest';
import { clampCrop, coverSize, cropLimits, photoStyle } from './crop';

test('coverSize: sisi pendek = diameter; ukuran belum diketahui dianggap persegi', () => {
  expect(coverSize(2000, 1000)).toEqual({ w: 2, h: 1 });
  expect(coverSize(1000, 1500)).toEqual({ w: 1, h: 1.5 });
  expect(coverSize(0, 0)).toEqual({ w: 1, h: 1 });
});
test('cropLimits: foto lanskap bisa digeser mendatar di zoom 1', () => {
  expect(cropLimits(2000, 1000, 1)).toEqual({ x: 0.5, y: 0 });
  expect(cropLimits(2000, 1000, 2)).toEqual({ x: 1.5, y: 0.5 });
  expect(cropLimits(1000, 1000, 1)).toEqual({ x: 0, y: 0 });
  expect(cropLimits(1000, 1000, 3)).toEqual({ x: 1, y: 1 });
  expect(cropLimits(0, 0, 2)).toEqual({ x: 0.5, y: 0.5 });
});
test('clampCrop menjepit zoom 1..3 dan geser ke batas', () => {
  expect(clampCrop({ x: 0.9, y: 0.3, zoom: 1 }, 2000, 1000)).toEqual({ x: 0.5, y: 0, zoom: 1 });
  expect(clampCrop({ x: -9, y: 9, zoom: 5 }, 1000, 1000)).toEqual({ x: -1, y: 1, zoom: 3 });
  expect(clampCrop({ x: 0, y: 0, zoom: 0.2 }, 1000, 1000)).toEqual({ x: 0, y: 0, zoom: 1 });
});
test('photoStyle: ukuran cover dan geser dalam piksel diameter', () => {
  const st = photoStyle({ x: 0.25, y: 0, zoom: 1.5 }, 2000, 1000, 200);
  expect(st.width).toBe(400);
  expect(st.height).toBe(200);
  expect(st.transform).toBe('translate(-50%, -50%) translate(50px, 0px) scale(1.5)');
});
