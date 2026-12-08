import { sampleCatalog } from '@/catalog/sample';
import { buildBase } from './pattern';
import { lengthStatus } from './length';
import { strandOf } from './test-utils';
import { ERROR_TEXT, insertWord, insertWordCentered, moveItem, placeHiasan, removeItem } from './hiasan';

const mk = () => buildBase(strandOf('senar', 16, []), ['pink', 'mutiara'], 'seling', sampleCatalog);

test('placeHiasan menyisipkan dan panjang tetap pas', () => {
  const r = placeHiasan(mk(), 'ikan', 5, sampleCatalog);
  expect(r.ok && r.strand.items[5].beadId).toBe('ikan');
  expect(r.ok && lengthStatus(r.strand, sampleCatalog).state).toBe('pas');
});
test('placeHiasan rejects unavailable bead', () => {
  expect(placeHiasan(mk(), 'rose', 0, sampleCatalog)).toEqual({ ok: false, reason: 'habis' });
});
test('placeHiasan refuses when no dasar left to remove', () => {
  const s = strandOf('senar', 16, Array(17).fill('ikan'));
  expect(placeHiasan(s, 'ikan', 0, sampleCatalog)).toEqual({ ok: false, reason: 'terlalu-panjang' });
});
test('placeHiasan menolak manik dasar dan menjepit indeks', () => {
  expect(() => placeHiasan(mk(), 'pink', 0, sampleCatalog)).toThrow('bukan hiasan: pink');
  const r = placeHiasan(mk(), 'ikan', 9999, sampleCatalog);
  expect(r.ok && r.strand.items.some(i => i.beadId === 'ikan')).toBe(true);
  const r2 = placeHiasan(mk(), 'ikan', -5, sampleCatalog);
  expect(r2.ok && r2.strand.items[0].beadId).toBe('ikan');
});
test('placeHiasan tidak mengubah input', () => {
  const b = mk();
  const snap = JSON.stringify(b);
  placeHiasan(b, 'ikan', 3, sampleCatalog);
  expect(JSON.stringify(b)).toBe(snap);
});
test('insertWord menormalkan huruf kecil dan spasi', () => {
  const r = insertWord(mk(), ' na ra ', 0, sampleCatalog);
  expect(r.ok && r.strand.items.slice(0, 4).map(i => i.beadId)).toEqual(['huruf-n', 'huruf-a', 'huruf-r', 'huruf-a']);
  expect(r.ok && new Set(r.strand.items.slice(0, 4).map(i => i.groupId)).size).toBe(1);
  expect(r.ok && r.strand.items[0].groupId).toBeTruthy();
});
test('insertWord kosong tidak mengubah strand', () => {
  const b = mk();
  const r = insertWord(b, '  ', 0, sampleCatalog);
  expect(r).toEqual({ ok: true, strand: b });
});
test('insertWord rejects unsupported characters', () => {
  expect(insertWord(mk(), 'Nara❤2', 0, sampleCatalog)).toEqual({ ok: false, reason: 'huruf-tidak-ada', missing: ['❤', '2'] });
});
test('insertWord missing unik sesuai urutan kemunculan', () => {
  expect(insertWord(mk(), '22a❤2', 0, sampleCatalog)).toEqual({ ok: false, reason: 'huruf-tidak-ada', missing: ['2', '❤'] });
});
test('insertWord huruf habis', () => {
  const cat = { ...sampleCatalog, beads: sampleCatalog.beads.map(b => (b.id === 'huruf-n' ? { ...b, available: false } : b)) };
  expect(insertWord(mk(), 'nara', 0, cat)).toEqual({ ok: false, reason: 'habis' });
});
test('insertWordCentered memusatkan kata di indeks 0', () => {
  const r = insertWordCentered(mk(), 'nara', sampleCatalog);
  const ids = r.ok ? r.strand.items.map(i => i.beadId) : [];
  expect([ids.at(-2), ids.at(-1), ids[0], ids[1]]).toEqual(['huruf-n', 'huruf-a', 'huruf-r', 'huruf-a']);
  expect(r.ok && lengthStatus(r.strand, sampleCatalog).state).toBe('pas');
});
test('moveItem memindah satu grup utuh', () => {
  const r = insertWord(mk(), 'ab', 0, sampleCatalog);
  if (!r.ok) throw new Error('gagal');
  const uid = r.strand.items[0].uid;
  const moved = moveItem(r.strand, uid, 20, sampleCatalog);
  expect(moved.items[20].beadId).toBe('huruf-a');
  expect(moved.items[21].beadId).toBe('huruf-b');
  expect(moved.items).toHaveLength(r.strand.items.length);
});
test('moveItem uid tidak dikenal mengembalikan strand yang sama', () => {
  const b = mk();
  expect(moveItem(b, 'tidak-ada', 3, sampleCatalog)).toBe(b);
});
test('moveItem menjepit toIndex', () => {
  const r = placeHiasan(mk(), 'ikan', 0, sampleCatalog);
  if (!r.ok) throw new Error('gagal');
  const moved = moveItem(r.strand, r.strand.items[0].uid, 99999, sampleCatalog);
  expect(moved.items.at(-1)?.beadId).toBe('ikan');
});
test('removeItem menghapus grup dan mengisi ulang manik dasar', () => {
  const r = insertWord(mk(), 'abc', 0, sampleCatalog);
  if (!r.ok) throw new Error('gagal');
  const removed = removeItem(r.strand, r.strand.items[1].uid, sampleCatalog);
  expect(removed.items.some(i => i.beadId.startsWith('huruf'))).toBe(false);
  expect(lengthStatus(removed, sampleCatalog).state).toBe('pas');
});
test('ERROR_TEXT', () => {
  expect(ERROR_TEXT['terlalu-panjang']).toBe('Gelangnya sudah penuh. Hapus satu hiasan dulu ya.');
  expect(ERROR_TEXT.habis).toBe('Yah, manik ini lagi habis.');
  expect(ERROR_TEXT['huruf-tidak-ada']).toBe('Huruf ini belum tersedia: ');
});
