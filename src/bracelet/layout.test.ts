import { sampleCatalog } from '@/catalog/sample';
import { layoutRing } from './layout';
import { strandOf } from './test-utils';

test('item pertama berpusat di bawah untuk strand seragam', () => {
  const s = strandOf('senar', 16, Array(4).fill('pink'));
  const [p0] = layoutRing(s, sampleCatalog, 100);
  const a = Math.PI / 2 + 2 * Math.PI * (1.5 / 12);
  expect(p0.x).toBeCloseTo(100 * Math.cos(a)); expect(p0.y).toBeCloseTo(100 * Math.sin(a));
});
test('ukuran sebanding dengan lebar', () => {
  const s = strandOf('senar', 16, ['pink', 'ikan']);
  const [a, b] = layoutRing(s, sampleCatalog, 100);
  expect(b.sizePx / a.sizePx).toBeCloseTo(10 / 3);
});
test('rotasi stabil dan dalam batas', () => {
  const s = strandOf('senar', 16, Array(30).fill('pink'));
  const r1 = layoutRing(s, sampleCatalog, 100), r2 = layoutRing(s, sampleCatalog, 100);
  r1.forEach((p, i) => { expect(p.rotationDeg).toBe(r2[i].rotationDeg); expect(Math.abs(p.rotationDeg)).toBeLessThanOrEqual(8); });
});
