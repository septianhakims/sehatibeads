import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { validateCatalog } from './validate';
import { sampleCatalog } from './sample';
import { findBead, getCatalog, makeUid } from './index';
import type { Catalog } from './types';
import { designUnavailable, hasUnavailableBead } from './availability';
import { lengthStatus } from '@/bracelet/length';

test('data contoh valid', () => { expect(validateCatalog(sampleCatalog)).toEqual([]); });
test('menolak id manik ganda', () => {
  const c = structuredClone(sampleCatalog); c.beads.push({ ...c.beads[0] });
  expect(validateCatalog(c)).toContain(`id manik ganda: ${c.beads[0].id}`);
});
test('menolak lebar manik <= 0', () => {
  const c = structuredClone(sampleCatalog); c.beads[0].widthMm = 0;
  expect(validateCatalog(c)).toContain(`lebar manik tidak valid: ${c.beads[0].id}`);
});
test('menolak koleksi yang memakai manik tidak dikenal', () => {
  const c = structuredClone(sampleCatalog); c.collections[0].strand.items[0].beadId = 'tidak-ada';
  expect(validateCatalog(c)).toContain(`koleksi ${c.collections[0].slug} memakai manik tidak dikenal: tidak-ada`);
});
test('menolak huruf tanpa letter A-Z', () => {
  const c = structuredClone(sampleCatalog); const h = c.beads.find(b => b.category === 'huruf')!; h.letter = 'ab';
  expect(validateCatalog(c)).toContain(`huruf tidak valid: ${h.id}`);
});
test('menolak id tali ganda', () => {
  const c = structuredClone(sampleCatalog); c.cords.push({ ...c.cords[0] });
  expect(validateCatalog(c)).toContain(`id tali ganda: ${c.cords[0].id}`);
});
test('menolak koleksi dengan tali tidak dikenal', () => {
  const c = structuredClone(sampleCatalog); c.collections[0].strand.cordId = 'tidak-ada';
  expect(validateCatalog(c)).toContain(`koleksi ${c.collections[0].slug} memakai tali tidak dikenal: tidak-ada`);
});
test('menolak layer dasar untuk kategori selain manik', () => {
  const c = structuredClone(sampleCatalog); const h = c.beads.find(b => b.category === 'charm')!; h.layer = 'dasar';
  expect(validateCatalog(c)).toContain(`layer tidak sesuai kategori: ${h.id}`);
});
test('menolak tali kosong di lapis hiasan', () => {
  const c = structuredClone(sampleCatalog); const t = c.beads.find(b => b.category === 'tali')!; t.layer = 'hiasan';
  expect(validateCatalog(c)).toContain(`layer tidak sesuai kategori: ${t.id}`);
});
test('total lebar tiap koleksi pas untuk 16 cm (167-173 mm)', () => {
  for (const col of sampleCatalog.collections) {
    const total = col.strand.items.reduce((s, it) => s + findBead(sampleCatalog, it.beadId).widthMm, 0);
    expect(col.strand.wristCm).toBe(16);
    expect(total).toBeGreaterThanOrEqual(167);
    expect(total).toBeLessThanOrEqual(173);
  }
});
test('nara memuat N-A-R-A berurutan (melingkar, terpusat di sambungan) dengan satu groupId', () => {
  const nara = sampleCatalog.collections.find(c => c.slug === 'nara')!;
  const ring = [...nara.strand.items, ...nara.strand.items]; // gelang melingkar: akhir array bersambung ke awal
  const ids = ring.map(i => i.beadId);
  const at = ids.findIndex((_, i) => ids.slice(i, i + 4).join() === 'huruf-n,huruf-a,huruf-r,huruf-a');
  expect(at).toBe(nara.strand.items.length - 2);
  const groups = new Set(ring.slice(at, at + 4).map(i => i.groupId));
  expect(groups.size).toBe(1);
  expect([...groups][0]).toBeTruthy();
});
test('rentang pergelangan contoh 12-22 cm langkah 0,5', () => {
  expect(sampleCatalog.wristRangeCm).toEqual({ min: 12, max: 22, step: 0.5 });
});
test('menolak rentang pergelangan tidak valid', () => {
  const c = structuredClone(sampleCatalog); c.wristRangeCm = { min: 22, max: 12, step: 0.5 };
  expect(validateCatalog(c)).toContain('rentang pergelangan tidak valid');
  const d = structuredClone(sampleCatalog); d.wristRangeCm = { min: 12, max: 22, step: 0 };
  expect(validateCatalog(d)).toContain('rentang pergelangan tidak valid');
});
test('menolak pilihan pergelangan di luar rentang atau langkah', () => {
  const c = structuredClone(sampleCatalog); c.wristOptionsCm = [16, 30, 15.3];
  expect(validateCatalog(c)).toContain('ukuran pergelangan di luar rentang: 30');
  expect(validateCatalog(c)).toContain('ukuran pergelangan di luar rentang: 15.3');
});
test('cloud memakai rose yang habis', () => {
  const cloud = sampleCatalog.collections.find(c => c.slug === 'cloud')!;
  expect(cloud.strand.items.some(i => i.beadId === 'rose')).toBe(true);
  expect(findBead(sampleCatalog, 'rose').available).toBe(false);
});
test('findBead melempar untuk id tidak dikenal', () => {
  expect(() => findBead(getCatalog(), 'xx')).toThrow('manik tidak dikenal: xx');
});
test('makeUid unik', () => { expect(makeUid()).not.toBe(makeUid()); });

describe('koleksi foto, couple, inspirasi', () => {
  const clone = () => structuredClone(sampleCatalog);
  const duo = (c: Catalog) => c.collections.find(x => x.slug === 'sehati-duo')!;

  test('produk couple contoh punya partner tersendiri dan semua gelang pas 16 cm', () => {
    const d = duo(sampleCatalog);
    expect(d.partner).toBeDefined();
    expect(d.partner!.items.map(i => i.beadId)).not.toEqual(d.strand.items.map(i => i.beadId));
    for (const s of [d.strand, d.partner!]) expect(lengthStatus(s, sampleCatalog).state).toBe('pas');
    expect(sampleCatalog.collectionHeaderPhoto).toBeNull();
  });
  test('inspirasi contoh: 3 desain, pas 16 cm, manik tersedia, slug berbeda dari koleksi', () => {
    expect(sampleCatalog.inspirations.map(i => i.slug)).toEqual(['manis', 'laut', 'senja']);
    for (const i of sampleCatalog.inspirations) {
      expect(lengthStatus(i.strand, sampleCatalog).state).toBe('pas');
      expect(hasUnavailableBead(i.strand, sampleCatalog)).toBe(false);
    }
  });
  test('menolak path foto yang tidak dimulai /koleksi/', () => {
    const c = clone(); c.collections[0].photos = ['/koleksi/peony/1.jpg', 'https://x.test/a.jpg'];
    expect(validateCatalog(c)).toContain(`koleksi ${c.collections[0].slug} memakai path foto tidak valid: https://x.test/a.jpg`);
    expect(validateCatalog(c)).toHaveLength(1);
  });
  test('menolak partner dengan manik atau tali tidak dikenal', () => {
    const c = clone(); duo(c).partner!.items[0].beadId = 'tidak-ada'; duo(c).partner!.cordId = 'tidak-ada';
    expect(validateCatalog(c)).toContain('koleksi sehati-duo memakai manik tidak dikenal: tidak-ada');
    expect(validateCatalog(c)).toContain('koleksi sehati-duo memakai tali tidak dikenal: tidak-ada');
  });
  test('menolak inspirasi: slug ganda, manik dan tali tidak dikenal', () => {
    const c = clone(); c.inspirations.push(structuredClone(c.inspirations[0]));
    expect(validateCatalog(c)).toContain(`slug inspirasi ganda: ${c.inspirations[0].slug}`);
    const d = clone(); d.inspirations[1].strand.items[0].beadId = 'tidak-ada'; d.inspirations[1].strand.cordId = 'tidak-ada';
    expect(validateCatalog(d)).toContain('inspirasi laut memakai manik tidak dikenal: tidak-ada');
    expect(validateCatalog(d)).toContain('inspirasi laut memakai tali tidak dikenal: tidak-ada');
  });
  test('foto header: null atau path /koleksi/, selain itu ditolak', () => {
    const c = clone(); c.collectionHeaderPhoto = '/koleksi/header.jpg';
    expect(validateCatalog(c)).toEqual([]);
    c.collectionHeaderPhoto = '/lain/header.jpg';
    expect(validateCatalog(c)).toContain('foto header tidak valid: /lain/header.jpg');
  });
  test('designUnavailable: couple habis bila salah satu gelang punya manik habis', () => {
    const c = clone();
    expect(designUnavailable(duo(c), c)).toBe(false);
    duo(c).partner!.items[0].beadId = 'rose';
    expect(hasUnavailableBead(duo(c).strand, c)).toBe(false);
    expect(designUnavailable(duo(c), c)).toBe(true);
    const d = clone(); duo(d).strand.items[0].beadId = 'rose';
    expect(designUnavailable(duo(d), d)).toBe(true);
    expect(designUnavailable(d.collections.find(x => x.slug === 'cloud')!, d)).toBe(true);
  });
  test('designUnavailable: tali desain yang habis juga membuat produk habis, termasuk tali gelang 2', () => {
    const c = clone();
    c.cords.push({ ...c.cords.find(k => k.id === 'senar')!, id: 'senar-habis', available: false });
    const peony = c.collections.find(x => x.slug === 'peony')!;
    expect(designUnavailable(peony, c)).toBe(false);
    peony.strand.cordId = 'senar-habis';
    expect(designUnavailable(peony, c)).toBe(true);
    expect(designUnavailable(duo(c), c)).toBe(false);
    duo(c).partner!.cordId = 'senar-habis';
    expect(designUnavailable(duo(c), c)).toBe(true);
  });
});

test('setiap manik memakai gambar render 3D yang ada di public/beads/3d (scripts/render-manik-3d.mjs)', () => {
  // Tali kosong tidak punya gambar: digambar sebagai tali dengan warna tali gelang.
  for (const b of sampleCatalog.beads.filter(x => x.category !== 'tali')) {
    expect(b.image, b.id).toBe(`/beads/3d/${b.id}.webp`);
    expect(existsSync(join(process.cwd(), 'public', b.image)), `${b.image} belum dirender`).toBe(true);
  }
});
