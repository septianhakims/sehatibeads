import { expect, test } from 'vitest';
import { KEYFRAMES, poseAt } from './track';

test('sebelum dicubit gelang rebah di meja (pipih)', () => {
  const p = poseAt(1);
  expect(p.scaleY).toBeLessThan(0.5);
  expect(p).toEqual(poseAt(0));
});

test('setelah diangkat gelang menggantung penuh dan naik', () => {
  const lifted = poseAt(4.6);
  expect(lifted.scaleY).toBe(1);
  expect(lifted.y).toBeLessThan(poseAt(1).y);
});

test('interpolasi linear di antara dua keyframe', () => {
  const a = KEYFRAMES[KEYFRAMES.length - 2];
  const b = KEYFRAMES[KEYFRAMES.length - 1];
  const mid = poseAt((a.t + b.t) / 2);
  expect(mid.x).toBeCloseTo((a.x + b.x) / 2);
  expect(mid.y).toBeCloseTo((a.y + b.y) / 2);
});

test('di luar rentang waktu dijepit ke keyframe pertama/terakhir', () => {
  expect(poseAt(-1)).toEqual(poseAt(0));
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  expect(poseAt(99)).toEqual({ x: last.x, y: last.y, scaleY: last.scaleY, rotate: last.rotate });
});
