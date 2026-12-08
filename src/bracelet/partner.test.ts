import { sampleCatalog } from '@/catalog/sample';
import { buildBase } from './pattern';
import { placeHiasan, insertWord } from './hiasan';
import { strandOf } from './test-utils';
import { makePartner } from './partner';
import type { EditResult } from './hiasan';

const must = (r: EditResult) => {
  if (!r.ok) throw new Error(r.reason);
  return r.strand;
};

test('makePartner menukar dua warna dasar terbanyak', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink', 'mutiara'], 'seling', sampleCatalog);
  const p = makePartner(s, sampleCatalog);
  expect(p.items.map(i => i.beadId)).toEqual(s.items.map(i => (i.beadId === 'pink' ? 'mutiara' : 'pink')));
  expect(p.items[0].uid).not.toBe(s.items[0].uid);
  expect(p.cordId).toBe(s.cordId);
  expect(p.wristCm).toBe(s.wristCm);
});

test('makePartner membiarkan hiasan', () => {
  let s = buildBase(strandOf('senar', 16, []), ['pink', 'mutiara'], 'seling', sampleCatalog);
  s = must(placeHiasan(s, 'ikan', 5, sampleCatalog));
  s = must(insertWord(s, 'AB', 10, sampleCatalog));
  const p = makePartner(s, sampleCatalog);
  expect(p.items).toHaveLength(s.items.length);
  s.items.forEach((it, i) => {
    const bead = sampleCatalog.beads.find(b => b.id === it.beadId)!;
    if (bead.layer === 'hiasan') expect(p.items[i].beadId).toBe(it.beadId);
    expect(p.items[i].uid).not.toBe(it.uid);
  });
  const groups = (st: typeof s) => st.items.map(i => i.groupId).filter(Boolean);
  expect(new Set(groups(p)).size).toBe(1);
  expect(groups(p)).toHaveLength(2);
  expect(new Set(groups(p))).not.toEqual(new Set(groups(s)));
});

test('makePartner satu jenis dasar tidak mengubah dasar', () => {
  const s = strandOf('senar', 16, ['pink', 'pink', 'pink']);
  const p = makePartner(s, sampleCatalog);
  expect(p.items.map(i => i.beadId)).toEqual(['pink', 'pink', 'pink']);
  expect(p.items[0].uid).not.toBe(s.items[0].uid);
});

test('makePartner seri frekuensi dipecah urutan kemunculan', () => {
  const s = strandOf('senar', 16, ['biru', 'pink', 'lilac', 'pink', 'biru', 'lilac']);
  const p = makePartner(s, sampleCatalog);
  expect(p.items.map(i => i.beadId)).toEqual(['pink', 'biru', 'lilac', 'biru', 'pink', 'lilac']);
});
