import { expect, test } from 'vitest';
import { KEYFRAMES, PINCH_T, keyframeAt, poseAt } from './track';

test('sebelum dicubit gelang rebah di meja, diam, belum terangkat', () => {
  const p = poseAt(1);
  expect(p.tiltX).toBeGreaterThan(60);
  expect(p.lift).toBe(0);
  expect(p.rotate).toBe(0);
  expect(p.tiltY).toBe(0);
  expect(p).toEqual(poseAt(0));
});

test('setelah diangkat gelang menggantung menghadap kamera dan naik', () => {
  const lifted = poseAt(4.6);
  expect(lifted.tiltX).toBeLessThan(20);
  expect(lifted.lift).toBe(1);
  expect(lifted.y).toBeLessThan(poseAt(1).y);
});

test('saat menggantung gelang berayun dan berputar (tidak kaku)', () => {
  const a = poseAt(PINCH_T + 0.3);
  const b = poseAt(PINCH_T + 0.6);
  expect(a.tiltY).not.toBe(0);
  expect(a.rotate).not.toBeCloseTo(b.rotate, 1);
});

test('lift naik bertahap antara cubitan dan terangkat penuh', () => {
  const mid = poseAt(3.7);
  expect(mid.lift).toBeGreaterThan(0);
  expect(mid.lift).toBeLessThan(1);
});

test('interpolasi linear di antara dua keyframe', () => {
  const a = KEYFRAMES[KEYFRAMES.length - 2];
  const b = KEYFRAMES[KEYFRAMES.length - 1];
  const mid = keyframeAt((a.t + b.t) / 2);
  expect(mid.x).toBeCloseTo((a.x + b.x) / 2);
  expect(mid.y).toBeCloseTo((a.y + b.y) / 2);
});

test('di luar rentang waktu dijepit ke keyframe pertama/terakhir', () => {
  expect(poseAt(-1)).toEqual(poseAt(0));
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  expect(keyframeAt(99)).toMatchObject({ x: last.x, y: last.y, tiltX: last.tiltX });
});
