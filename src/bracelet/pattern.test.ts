import { sampleCatalog } from '@/catalog/sample';
import { buildBase, fillPattern, PATTERNS } from './pattern';
import { lengthStatus } from './length';
import { item, strandOf } from './test-utils';

test('seling', () => { expect(fillPattern(['a','b'], 'seling', 5)).toEqual(['a','b','a','b','a']); });
test('blok per 4', () => { expect(fillPattern(['a','b'], 'blok', 10)).toEqual(['a','a','a','a','b','b','b','b','a','a']); });
test('gradasi naik lalu turun', () => { const r = fillPattern(['a','b','c'], 'gradasi', 12); expect(r[0]).toBe('a'); expect(r[6]).toBe('c'); expect(r[11]).toBe('a'); });
test('acak deterministik per seed', () => { expect(fillPattern(['a','b','c'], 'acak', 20, 7)).toEqual(fillPattern(['a','b','c'], 'acak', 20, 7)); });
test('acak berbeda untuk seed berbeda', () => { expect(fillPattern(['a','b','c'], 'acak', 30, 1)).not.toEqual(fillPattern(['a','b','c'], 'acak', 30, 2)); });
test('tengah: aksen di sekitar indeks 0', () => { const r = fillPattern(['a','b'], 'tengah', 56); expect(r[0]).toBe('b'); expect(r[4]).toBe('b'); expect(r[28]).toBe('a'); expect(r[52]).toBe('b'); });
test('tengah dengan 3 manik memakai cincin kedua', () => {
  const r = fillPattern(['a','b','c'], 'tengah', 56);
  expect(r[6]).toBe('c');
  expect(r[9]).toBe('a');
});
test('k=1 semua pola mengembalikan id itu', () => {
  for (const p of PATTERNS) expect(fillPattern(['a'], p.id, 6)).toEqual(Array(6).fill('a'));
});
test('count <= 0 mengembalikan array kosong', () => {
  expect(fillPattern(['a','b'], 'seling', 0)).toEqual([]);
  expect(fillPattern(['a','b'], 'seling', -3)).toEqual([]);
});
test('PATTERNS punya 5 pola dengan label dan petunjuk', () => {
  expect(PATTERNS.map(p => p.id)).toEqual(['seling','blok','gradasi','acak','tengah']);
  expect(PATTERNS[4]).toEqual({ id: 'tengah', label: 'Fokus tengah', hint: 'warna A, aksen B di tengah' });
});

test('buildBase menghasilkan panjang pas', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  expect(lengthStatus(s, sampleCatalog).state).toBe('pas');
});
test('buildBase mempertahankan hiasan dan urutannya, tanpa mengubah input', () => {
  const base = strandOf('senar', 16, Array(20).fill('krem'));
  const input = { ...base, items: [...base.items.slice(0, 5), item('ikan'), ...base.items.slice(5, 12), item('huruf-a'), ...base.items.slice(12)] };
  const snapshot = JSON.stringify(input);
  const s = buildBase(input, ['pink','mutiara'], 'seling', sampleCatalog);
  expect(JSON.stringify(input)).toBe(snapshot);
  expect(lengthStatus(s, sampleCatalog).state).toBe('pas');
  expect(s.items.filter(i => i.beadId === 'ikan' || i.beadId.startsWith('huruf')).map(i => i.beadId)).toEqual(['ikan', 'huruf-a']);
  expect(s.items.filter(i => !['ikan','huruf-a'].includes(i.beadId)).every(i => ['pink','mutiara'].includes(i.beadId))).toBe(true);
});
test('buildBase mengabaikan manik habis', () => {
  const s = buildBase(strandOf('senar', 16, []), ['rose','pink'], 'seling', sampleCatalog);
  expect(s.items.every(i => i.beadId === 'pink')).toBe(true);
});
test('buildBase memakai paling banyak 4 warna', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink','mutiara','krem','lilac','biru','mint'], 'seling', sampleCatalog);
  expect(s.items.length).toBeGreaterThan(0);
  expect(s.items.every(i => ['pink','mutiara','krem','lilac'].includes(i.beadId))).toBe(true);
  expect(new Set(s.items.map(i => i.beadId))).toEqual(new Set(['pink','mutiara','krem','lilac']));
});
