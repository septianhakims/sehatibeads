import { findBead } from '@/catalog';
import type { Strand } from '@/catalog';
import { sampleCatalog } from '@/catalog/sample';
import { insertWordCentered } from './hiasan';
import { layoutRing } from './layout';
import { buildBase } from './pattern';
import { strandOf } from './test-utils';

// Huruf di gelang dibaca kiri ke kanan menurut posisi x di layar.
const readLetters = (strand: Strand) =>
  layoutRing(strand, sampleCatalog, 100)
    .map(p => ({ x: p.x, letter: findBead(sampleCatalog, p.beadId).letter }))
    .filter(p => p.letter !== undefined)
    .sort((a, b) => a.x - b.x)
    .map(p => p.letter)
    .join('');

test('item pertama berpusat di bawah untuk strand seragam', () => {
  const s = strandOf('senar', 16, Array(4).fill('pink'));
  const [p0] = layoutRing(s, sampleCatalog, 100);
  // indeks naik berlawanan arah jarum jam di layar: item 0 tepat di kanan titik bawah
  const a = Math.PI / 2 - 2 * Math.PI * (1.5 / 12);
  expect(p0.x).toBeCloseTo(100 * Math.cos(a)); expect(p0.y).toBeCloseTo(100 * Math.sin(a));
  expect(p0.x).toBeGreaterThan(0);
});
test('kata terpusat terbaca kiri ke kanan di bawah gelang', () => {
  const base = buildBase(strandOf('senar', 16, []), ['pink', 'mutiara'], 'seling', sampleCatalog);
  const r = insertWordCentered(base, 'NARA', sampleCatalog);
  if (!r.ok) throw new Error('gagal');
  const placed = layoutRing(r.strand, sampleCatalog, 100);
  const letters = placed.filter(p => findBead(sampleCatalog, p.beadId).letter);
  letters.forEach(p => expect(p.y).toBeGreaterThan(90)); // semua di dekat titik bawah
  expect(readLetters(r.strand)).toBe('NARA');
});
test('koleksi contoh nara terbaca NARA', () => {
  const nara = sampleCatalog.collections.find(c => c.slug === 'nara')!;
  expect(readLetters(nara.strand)).toBe('NARA');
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
