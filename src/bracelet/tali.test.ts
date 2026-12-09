import { expect, test } from 'vitest';
import { sampleCatalog as cat } from '@/catalog/sample';
import { colorBeads, findBead, hasBeads, isTali, taliBead } from '@/catalog';
import type { Strand } from '@/catalog';
import { frontCenterMm } from '@/card/drape';
import { placeHiasan } from './hiasan';
import { makePartner } from './partner';
import { suggestDesigns } from './suggest';
import { lengthStatus } from './length';
import { buildBase, guessModel, MODELS, modelMask } from './pattern';
import { firstAvailableBase, resizeBase } from './resize';
import { strandOf } from './test-utils';

// [Keputusan pemilik 2026-12-09] Gelang tidak harus penuh manik: bagian kosong berupa tali polos.
const taliCount = (s: Strand) => s.items.filter(it => isTali(findBead(cat, it.beadId))).length;
const beadCount = (s: Strand) => s.items.length - taliCount(s);
const model = (m: Parameters<typeof modelMask>[0]) =>
  buildBase(strandOf('senar', 16, []), ['pink', 'lilac'], 'seling', cat, undefined, m);

test('katalog contoh punya tali kosong di lapis dasar, terpisah dari warna manik', () => {
  const t = taliBead(cat);
  expect(t?.layer).toBe('dasar');
  expect(colorBeads(cat).length).toBeGreaterThan(0);
  expect(colorBeads(cat).some(isTali)).toBe(false);
  expect(firstAvailableBase(cat)?.id).not.toBe(t?.id);
});

test('hasBeads: gelang yang cuma tali dianggap kosong', () => {
  expect(hasBeads(strandOf('senar', 16, ['tali', 'tali']), cat)).toBe(false);
  expect(hasBeads(strandOf('senar', 16, ['tali', 'pink']), cat)).toBe(true);
  expect(hasBeads(strandOf('senar', 16, []), cat)).toBe(false);
});

test('MODELS: penuh, satu blok, tiga titik, berjarak', () => {
  expect(MODELS.map(m => m.id)).toEqual(['penuh', 'blok', 'titik', 'jarak']);
});

test('modelMask: penuh semua manik', () => {
  expect(modelMask('penuh', 12).every(Boolean)).toBe(true);
});

test('modelMask: blok sepertiga gelang, berpusat di sambungan', () => {
  const m = modelMask('blok', 60);
  expect(m.filter(Boolean)).toHaveLength(20);
  expect(m[0]).toBe(true);
  expect(m[59]).toBe(true);
  expect(m[9]).toBe(true);
  expect(m[50]).toBe(true);
  expect(m[10]).toBe(false);
  expect(m[30]).toBe(false);
});

test('modelMask: tiga titik berjarak sama, satu di sambungan', () => {
  const m = modelMask('titik', 60);
  expect(m.filter(Boolean)).toHaveLength(12);
  for (const i of [0, 59, 20, 40]) expect(m[i]).toBe(true);
  for (const i of [10, 30, 50]) expect(m[i]).toBe(false);
});

test('modelMask: berjarak satu manik tiap tiga slot', () => {
  expect(modelMask('jarak', 9)).toEqual([true, false, false, true, false, false, true, false, false]);
});

test('buildBase model blok: manik di sambungan, sisanya tali, panjang pas', () => {
  const s = model('blok');
  expect(lengthStatus(s, cat).state).toBe('pas');
  expect(s.items[0].beadId).not.toBe('tali');
  expect(s.items[Math.floor(s.items.length / 2)].beadId).toBe('tali');
  expect(new Set(s.items.map(it => it.beadId))).toEqual(new Set(['pink', 'lilac', 'tali']));
  expect(taliCount(s)).toBeGreaterThan(beadCount(s));
});

test('buildBase tanpa model (penuh) tidak memakai tali', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink', 'lilac'], 'seling', cat);
  expect(taliCount(s)).toBe(0);
});

test('buildBase model bertali di katalog tanpa tali kosong jadi penuh', () => {
  const noTali = { ...cat, beads: cat.beads.filter(b => !isTali(b)) };
  const s = buildBase(strandOf('senar', 16, []), ['pink', 'lilac'], 'seling', noTali, undefined, 'blok');
  expect(s.items.some(it => it.beadId === 'tali')).toBe(false);
  expect(lengthStatus(s, noTali).state).toBe('pas');
});

test('ganti ukuran pergelangan: tali yang memanjang/memendek, jumlah manik tetap', () => {
  const s = model('blok');
  for (const wristCm of [14, 18, 21]) {
    const r = resizeBase({ ...s, wristCm }, cat);
    expect(lengthStatus(r, cat).state).toBe('pas');
    expect(beadCount(r)).toBe(beadCount(s));
  }
});

test('tambah hiasan di gelang bertali: tali yang dikurangi, manik tetap', () => {
  const s = model('titik');
  const r = placeHiasan(s, 'ikan', 5, cat);
  if (!r.ok) throw new Error('placeHiasan gagal');
  expect(lengthStatus(r.strand, cat).state).toBe('pas');
  expect(beadCount(r.strand)).toBe(beadCount(s) + 1);
});

test('kartu: tanpa hiasan, kumpulan manik di gelang bertali yang menghadap depan', () => {
  const s = model('blok');
  const n = s.items.length;
  const k = Math.floor(n / 2);
  const rotated = { ...s, items: [...s.items.slice(k), ...s.items.slice(0, k)] };
  // Semua lebar 3 mm; sambungan asli (pusat blok) sekarang ada di indeks n - k.
  expect(frontCenterMm(rotated, cat)).toBeCloseTo((n - k) * 3, 0);
});

test('gelang pasangan: tali tetap di tempatnya, dua warna manik yang bertukar', () => {
  const s = model('blok');
  const p = makePartner(s, cat);
  p.items.forEach((it, i) => expect(it.beadId === 'tali').toBe(s.items[i].beadId === 'tali'));
  const swapped = { pink: 'lilac', lilac: 'pink', tali: 'tali' } as Record<string, string>;
  expect(p.items.map(it => it.beadId)).toEqual(s.items.map(it => swapped[it.beadId]));
});

test('Bantu aku pilih tidak pernah memakai tali kosong sebagai warna', () => {
  for (const vibe of ['kalem', 'ceria', 'couple'] as const) {
    for (const favoriteBeadId of ['pink', 'tali']) {
      const r = suggestDesigns({ vibe, favoriteBeadId, cordId: 'senar', wristCm: 16 }, cat);
      r.forEach(s => expect(s.items.some(it => it.beadId === 'tali')).toBe(false));
    }
  }
});

test('guessModel mengenali model gelang, juga setelah ukurannya diganti', () => {
  for (const m of MODELS) {
    const s = model(m.id);
    expect(guessModel(s, cat)).toBe(m.id);
    expect(guessModel(resizeBase({ ...s, wristCm: 18 }, cat), cat)).toBe(m.id);
  }
  expect(guessModel(strandOf('senar', 16, ['pink', 'ikan', 'pink']), cat)).toBe('penuh');
});
