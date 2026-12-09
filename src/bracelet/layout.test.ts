import { findBead } from '@/catalog';
import type { Strand } from '@/catalog';
import { sampleCatalog } from '@/catalog/sample';
import { insertWordCentered } from './hiasan';
import { layoutRing, nearestByAngle, ringStartAngle, topGapIndex } from './layout';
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
test('topGapIndex: titik sisip paling atas cincin (setengah panjang dari sambungan)', () => {
  expect(topGapIndex(strandOf('senar', 16, Array(10).fill('pink')), sampleCatalog)).toBe(5);
  // ikan 10 mm di sambungan memutar cincin 5 mm (supaya ikan di tengah bawah),
  // jadi puncak visual ada di 34/2 + 5 = 22 mm: sesudah ikan dan 4 manik
  expect(topGapIndex(strandOf('senar', 16, ['ikan', ...Array(8).fill('pink')]), sampleCatalog)).toBe(5);
  expect(topGapIndex(strandOf('senar', 16, []), sampleCatalog)).toBe(0);
});
test('nearestByAngle memilih sudut terdekat dan melewati batas -π/π', () => {
  expect(nearestByAngle([0, Math.PI / 2, Math.PI], 1.4)).toBe(1);
  expect(nearestByAngle([0, Math.PI / 2, 3], -3.1)).toBe(2); // -3.1 dekat dengan 3 lewat ±π
  expect(nearestByAngle([], 0)).toBe(-1);
});
test('hiasan tunggal di sambungan digambar tepat di tengah bawah', () => {
  const [p0] = layoutRing(strandOf('senar', 16, ['ikan', ...Array(8).fill('pink')]), sampleCatalog, 100);
  expect(p0.x).toBeCloseTo(0);
  expect(p0.y).toBeCloseTo(100);
});
test('manik dasar dan kata di sambungan tidak menggeser cincin', () => {
  const [p0] = layoutRing(strandOf('senar', 16, Array(10).fill('pink')), sampleCatalog, 100);
  expect(p0.x).toBeCloseTo(100 * Math.cos(Math.PI / 2 - (2 * Math.PI * 1.5) / 30));
  const nara = sampleCatalog.collections.find(c => c.slug === 'nara')!;
  expect(readLetters(nara.strand)).toBe('NARA');
});

const xs = (strand: Strand, id: string) => layoutRing(strand, sampleCatalog, 100).filter(p => p.beadId === id);

test('deretan hiasan di sambungan digambar berpusat di tengah bawah', () => {
  const hearts = xs(strandOf('senar', 16, ['hati', 'hati', 'hati', ...Array(20).fill('pink')]), 'hati');
  expect(hearts.reduce((t, p) => t + p.x, 0) / 3).toBeCloseTo(0);
  expect(hearts[1].x).toBeCloseTo(0); // hati tengah tepat di bawah
});

test('deretan yang menyeberangi sambungan juga berpusat', () => {
  const hearts = xs(strandOf('senar', 16, ['hati', ...Array(20).fill('pink'), 'hati', 'hati']), 'hati');
  expect(hearts.reduce((t, p) => t + p.x, 0) / 3).toBeCloseTo(0);
});

test('topGapIndex mengikuti putaran cincin: titik sisip itu ada di puncak layar', () => {
  const s = strandOf('senar', 16, ['hati', 'hati', 'hati', 'hati', ...Array(20).fill('pink')]);
  const g = topGapIndex(s, sampleCatalog);
  const before = s.items.slice(0, g).reduce((t, it) => t + findBead(sampleCatalog, it.beadId).widthMm, 0);
  const a = ringStartAngle(s, sampleCatalog) - (2 * Math.PI * before) / 92; // total 4*8 + 20*3
  expect(Math.sin(a)).toBeCloseTo(-1, 3);
});
