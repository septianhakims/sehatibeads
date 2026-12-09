import { describe, expect, test } from 'vitest';
import { sampleCatalog } from '@/catalog/sample';
import { lengthStatus } from '@/bracelet/length';
import { buildBase } from '@/bracelet/pattern';
import { ERROR_TEXT } from '@/bracelet/hiasan';
import { strandOf } from '@/bracelet/test-utils';
import { initialState, reduce } from './reducer';

const cat = sampleCatalog;
const start = () =>
  reduce(
    initialState,
    { type: 'start', mode: 'single', strand: buildBase(strandOf('senar', 16, []), ['pink', 'mutiara'], 'seling', cat), source: { kind: 'nol' } },
    cat,
  );

describe('reducer start dengan partner', () => {
  const a = strandOf('senar', 16, []);
  const b = { ...strandOf('senar', 17, []), items: [{ uid: 'p1', beadId: 'biru' }] };
  test('couple + partner: dua gelang, aktif 0, riwayat kosong', () => {
    const s = reduce({ ...initialState, active: 1, history: [[a]] }, { type: 'start', mode: 'couple', strand: a, partner: b, source: { kind: 'koleksi', slug: 'sehati-duo' } }, cat);
    expect(s.strands).toEqual([a, b]);
    expect(s.active).toBe(0);
    expect(s.history).toEqual([]);
    expect(s.mode).toBe('couple');
  });
  test('tanpa partner perilaku tetap: satu gelang', () => {
    const s = reduce(initialState, { type: 'start', mode: 'couple', strand: a, source: { kind: 'nol' } }, cat);
    expect(s.strands).toEqual([a]);
  });
  test('partner diabaikan di mode single', () => {
    const s = reduce(initialState, { type: 'start', mode: 'single', strand: a, partner: b, source: { kind: 'nol' } }, cat);
    expect(s.strands).toEqual([a]);
  });
  test('source inspirasi diterima', () => {
    const s = reduce(initialState, { type: 'start', mode: 'single', strand: a, source: { kind: 'inspirasi', slug: 'manis' } }, cat);
    expect(s.source).toEqual({ kind: 'inspirasi', slug: 'manis' });
  });
});

describe('reducer', () => {
  test('undo mengembalikan strand sebelum aksi', () => {
    const s1 = start();
    const s2 = reduce(s1, { type: 'placeHiasan', beadId: 'ikan', atIndex: 3 }, cat);
    expect(s2.strands).not.toEqual(s1.strands);
    expect(reduce(s2, { type: 'undo' }, cat).strands).toEqual(s1.strands);
  });

  test('tapBase ignores unavailable bead', () => {
    const s1 = start();
    const s2 = reduce(s1, { type: 'tapBase', beadId: 'rose', atIndex: 0 }, cat);
    expect(s2.strands).toEqual(s1.strands);
    expect(s2.message).toBe(ERROR_TEXT.habis);
    expect(s2.history).toEqual(s1.history);
  });

  test('tapBase without atIndex, on hiasan index or out of range appends then resizes', () => {
    const s0 = reduce(start(), { type: 'placeHiasan', beadId: 'ikan', atIndex: 3 }, cat);
    const hiasanIdx = s0.strands[0].items.findIndex(i => i.beadId === 'ikan');
    for (const atIndex of [undefined, hiasanIdx, 999]) {
      const s = reduce(s0, { type: 'tapBase', beadId: 'pink', atIndex }, cat);
      expect(lengthStatus(s.strands[0], cat).state).toBe('pas');
      expect(s.strands[0].items.some(i => i.beadId === 'ikan')).toBe(true);
      expect(s.history).toHaveLength(s0.history.length + 1);
    }
  });

  test('tapBase with atIndex on dasar replaces bead id', () => {
    const s1 = start();
    const target = s1.strands[0].items[0];
    const other = target.beadId === 'pink' ? 'mutiara' : 'pink';
    const s2 = reduce(s1, { type: 'tapBase', beadId: other, atIndex: 0 }, cat);
    expect(s2.strands[0].items[0].beadId).toBe(other);
  });

  test('tapBase with non-dasar bead is ignored', () => {
    const s1 = start();
    const s2 = reduce(s1, { type: 'tapBase', beadId: 'ikan' }, cat);
    expect(s2).toEqual(s1);
  });

  test('setWrist menjaga panjang pas', () => {
    const s = reduce(start(), { type: 'setWrist', wristCm: 18 }, cat);
    expect(s.strands[0].wristCm).toBe(18);
    expect(lengthStatus(s.strands[0], cat).state).toBe('pas');
  });

  test('setCord updates cord and keeps length pas', () => {
    const s = reduce(start(), { type: 'setCord', cordId: 'benang' }, cat);
    expect(s.strands[0].cordId).toBe('benang');
    expect(lengthStatus(s.strands[0], cat).state).toBe('pas');
  });

  test('clear tidak pernah mengosongkan gelang', () => {
    const s = reduce(start(), { type: 'clear' }, cat);
    expect(s.strands[0].items.length).toBeGreaterThan(0);
  });

  test('clear: gelang jadi tali polos, panjang tetap pas', () => {
    const s = reduce(start(), { type: 'clear' }, cat);
    expect(s.strands[0].items.every(it => it.beadId === 'tali')).toBe(true);
    expect(lengthStatus(s.strands[0], cat).state).toBe('pas');
  });

  test('applyPattern dengan model memakai tali di bagian kosong', () => {
    const s = reduce(start(), { type: 'applyPattern', beadIds: ['pink', 'lilac'], pattern: 'seling', model: 'blok' }, cat);
    expect(s.strands[0].items.some(it => it.beadId === 'tali')).toBe(true);
    expect(lengthStatus(s.strands[0], cat).state).toBe('pas');
  });

  test('tapBase tali mengganti manik di posisi itu dengan tali', () => {
    const s = reduce(start(), { type: 'tapBase', beadId: 'tali', atIndex: 3 }, cat);
    expect(s.strands[0].items[3].beadId).toBe('tali');
    expect(lengthStatus(s.strands[0], cat).state).toBe('pas');
  });

  test('makePartner mengisi gelang kedua di mode couple', () => {
    const c = reduce(initialState, { type: 'start', mode: 'couple', strand: start().strands[0], source: { kind: 'nol' } }, cat);
    const s = reduce(c, { type: 'makePartner' }, cat);
    expect(s.strands).toHaveLength(2);
    expect(s.active).toBe(1);
  });

  test('makePartner and setActive are no-ops in single mode', () => {
    const s1 = start();
    expect(reduce(s1, { type: 'makePartner' }, cat)).toEqual(s1);
    expect(reduce(s1, { type: 'setActive', index: 1 }, cat)).toEqual(s1);
  });

  test('undo of makePartner keeps active valid', () => {
    const c = reduce(initialState, { type: 'start', mode: 'couple', strand: start().strands[0], source: { kind: 'nol' } }, cat);
    const u = reduce(reduce(c, { type: 'makePartner' }, cat), { type: 'undo' }, cat);
    expect(u.strands).toHaveLength(1);
    expect(u.active).toBe(0);
  });

  test('history dibatasi 30', () => {
    let s = start();
    for (let i = 0; i < 40; i++) s = reduce(s, { type: 'applyPattern', beadIds: ['pink', 'mutiara'], pattern: 'seling' }, cat);
    expect(s.history).toHaveLength(30);
  });

  test('failed edit and no-op never push history', () => {
    const s1 = start();
    const bad = reduce(s1, { type: 'insertWord', text: '😀', atIndex: 0 }, cat);
    expect(bad.strands).toEqual(s1.strands);
    expect(bad.history).toHaveLength(0);
    expect(bad.message).toContain(ERROR_TEXT['huruf-tidak-ada']);
    expect(reduce(s1, { type: 'remove', uid: 'nope' }, cat).history).toHaveLength(0);
    expect(reduce(s1, { type: 'undo' }, cat)).toEqual(s1);
    expect(reduce(bad, { type: 'dismissMessage' }, cat).message).toBeUndefined();
  });

  test('strand actions on empty state are no-ops', () => {
    expect(reduce(initialState, { type: 'clear' }, cat)).toEqual(initialState);
    expect(reduce(initialState, { type: 'setWrist', wristCm: 18 }, cat)).toEqual(initialState);
  });

  test('insertWord atIndex -1 centers the word', () => {
    const s = reduce(start(), { type: 'insertWord', text: 'AB', atIndex: -1 }, cat);
    expect(s.strands[0].items.filter(i => i.groupId)).toHaveLength(2);
    expect(s.history).toHaveLength(1);
  });

  test('insertWord terpusat mengganti kata di sambungan; undo mengembalikan kata lama', () => {
    const s1 = reduce(start(), { type: 'insertWord', text: 'NARA', atIndex: -1 }, cat);
    const s2 = reduce(s1, { type: 'insertWord', text: 'BOB', atIndex: -1 }, cat);
    const ids = (s: typeof s1) => s.strands[0].items.filter(i => i.groupId).map(i => i.beadId);
    expect(ids(s2)).toEqual(['huruf-b', 'huruf-b', 'huruf-o']); // B | B O: dua huruf pertama di akhir array
    expect(s2.history).toHaveLength(2);
    expect(reduce(s2, { type: 'undo' }, cat).strands).toEqual(s1.strands);
  });

  test('start mengatur ulang kartu agar desain baru tidak mewarisi foto atau teks', () => {
    const withCard = reduce(start(), { type: 'setCard', card: { kind: 'foto', photoUrl: 'blob:x', text: 'Raka', crop: { x: 0, y: 0, zoom: 2 } } }, cat);
    const r = reduce(withCard, { type: 'start', mode: 'single', strand: withCard.strands[0], source: { kind: 'nol' } }, cat);
    expect(r.card).toEqual({ kind: 'biasa' });
  });

  test('start resets history', () => {
    const s = reduce(start(), { type: 'clear' }, cat);
    expect(s.history).toHaveLength(1);
    const r = reduce(s, { type: 'start', mode: 'single', strand: s.strands[0], source: { kind: 'koleksi', slug: 'x' } }, cat);
    expect(r.history).toEqual([]);
    expect(r.source).toEqual({ kind: 'koleksi', slug: 'x' });
  });
});
