import { validateCatalog } from './validate';
import { sampleCatalog } from './sample';
import { findBead, getCatalog, makeUid } from './index';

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
