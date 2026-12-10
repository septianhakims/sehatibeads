import { expect, test } from 'vitest';
import { PACK_VIDEO, cardTopAt } from './video';

test('posisi kartu mengikuti frame video yang sedang tampil (24 fps)', () => {
  expect(cardTopAt(0)).toBe(PACK_VIDEO.top[0]);
  expect(cardTopAt(1 / 24)).toBe(PACK_VIDEO.top[1]); // awal frame 1 (waktu dari requestVideoFrameCallback)
  expect(cardTopAt(1.5 / 24)).toBe(PACK_VIDEO.top[1]); // masih frame 1
});

test('setelah kartu diam di dalam pouch, posisinya tetap sampai video habis', () => {
  const last = PACK_VIDEO.top[PACK_VIDEO.top.length - 1];
  expect(cardTopAt(7.9)).toBe(last);
  expect(cardTopAt(99)).toBe(last);
  expect(cardTopAt(-1)).toBe(PACK_VIDEO.top[0]);
});
