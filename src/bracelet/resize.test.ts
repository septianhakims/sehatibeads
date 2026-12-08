import { sampleCatalog } from '@/catalog/sample';
import { buildBase } from './pattern';
import { resizeBase } from './resize';
import { lengthStatus } from './length';
import { item, strandOf } from './test-utils';

function withHiasan() {
  const s = buildBase(strandOf('senar', 16, []), ['pink','mutiara'], 'seling', sampleCatalog);
  return { ...s, items: [...s.items.slice(0, 10), item('ikan'), ...s.items.slice(10, 30), item('huruf-a'), ...s.items.slice(30)] };
}
const hiasanIds = (s: ReturnType<typeof withHiasan>) =>
  s.items.filter(i => !i.beadId.startsWith('pink') && !i.beadId.startsWith('mutiara')).map(i => i.beadId);

test('resizeBase keeps hiasan order when wrist changes', () => {
  const r = resizeBase({ ...withHiasan(), wristCm: 18 }, sampleCatalog);
  expect(lengthStatus(r, sampleCatalog).state).toBe('pas');
  expect(hiasanIds(r)).toEqual(['ikan', 'huruf-a']);
});
test('resizeBase mengecilkan ke 14 cm tanpa menghapus hiasan', () => {
  const r = resizeBase({ ...withHiasan(), wristCm: 14 }, sampleCatalog);
  expect(lengthStatus(r, sampleCatalog).state).toBe('pas');
  expect(hiasanIds(r)).toEqual(['ikan', 'huruf-a']);
});
test('resizeBase pada strand kosong mengisi dengan manik dasar pertama yang tersedia', () => {
  const r = resizeBase(strandOf('senar', 16, []), sampleCatalog);
  expect(lengthStatus(r, sampleCatalog).state).toBe('pas');
  expect(r.items.every(i => i.beadId === 'pink')).toBe(true);
});
test('resizeBase tidak mengubah input dan memberi uid baru pada salinan', () => {
  const input = { ...withHiasan(), wristCm: 18 };
  const snapshot = JSON.stringify(input);
  const r = resizeBase(input, sampleCatalog);
  expect(JSON.stringify(input)).toBe(snapshot);
  expect(r).not.toBe(input);
  const uids = r.items.map(i => i.uid);
  expect(new Set(uids).size).toBe(uids.length);
});
test('resizeBase berhenti bila manik dasar habis dan masih lebih', () => {
  const s = strandOf('senar', 14, ['ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan','ikan']); // 140 mm, target 150 -> kurang
  const big = strandOf('senar', 14, Array(20).fill('ikan')); // 200 mm, lebih, tanpa dasar
  expect(resizeBase(big, sampleCatalog).items).toHaveLength(20);
  expect(lengthStatus(resizeBase(s, sampleCatalog), sampleCatalog).state).toBe('pas');
});
test('resizeBase berhenti saat satu langkah melompati pita toleransi', () => {
  const cat = { ...sampleCatalog, cords: sampleCatalog.cords.map(c => ({ ...c, toleranceMm: 0.5 })) };
  // 3 mm per manik, target 170: tidak ada jumlah manik yang jatuh dalam ±0.5 mm
  const r = resizeBase(strandOf('senar', 16, Array(30).fill('pink')), cat);
  const { filledMm, targetMm } = lengthStatus(r, cat);
  expect(Math.abs(filledMm - targetMm)).toBeLessThanOrEqual(1.5);
});
test('resizeBase turun ke langkah satu manik setelah lompatan pertama melewati toleransi', () => {
  const beads = sampleCatalog.beads.map(b => (b.id === 'pink' ? { ...b, widthMm: 3 } : b.id === 'mutiara' ? { ...b, widthMm: 7 } : b));
  const cat = { ...sampleCatalog, beads, cords: sampleCatalog.cords.map(c => ({ ...c, toleranceMm: 3 })) };
  const s = strandOf('senar', 16, [...Array(10).fill('mutiara'), 'pink']);
  const r = resizeBase(s, cat);
  expect(lengthStatus(r, cat).state).toBe('pas');
});
