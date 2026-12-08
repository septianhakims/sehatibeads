import { sampleCatalog } from '@/catalog/sample';
import { filledLengthMm, lengthStatus, targetLengthMm } from './length';
import { strandOf } from './test-utils';

test('target = pergelangan + kelonggaran tali', () => {
  expect(targetLengthMm(strandOf('senar', 16, []), sampleCatalog)).toBe(170);
  expect(targetLengthMm(strandOf('benang', 16, []), sampleCatalog)).toBe(180);
});

test('panjang terisi = jumlah lebar', () => {
  expect(filledLengthMm(strandOf('senar', 16, ['pink', 'huruf-a', 'ikan']), sampleCatalog)).toBe(19);
});

test('status memakai toleransi ±3 mm', () => {
  const s = (n: number) => strandOf('senar', 16, Array(n).fill('pink'));
  expect(lengthStatus(s(55), sampleCatalog).state).toBe('kurang'); // 165
  expect(lengthStatus(s(56), sampleCatalog).state).toBe('pas');    // 168
  expect(lengthStatus(s(57), sampleCatalog).state).toBe('pas');    // 171
  expect(lengthStatus(s(58), sampleCatalog).state).toBe('lebih');  // 174
});

function cloneWith(bead: { id: string; widthMm: number } | null, tolerance?: number) {
  return {
    ...sampleCatalog,
    beads: bead
      ? [...sampleCatalog.beads, { ...sampleCatalog.beads.find(b => b.layer === 'dasar')!, ...bead }]
      : sampleCatalog.beads,
    cords: sampleCatalog.cords.map(c => (tolerance === undefined ? c : { ...c, toleranceMm: tolerance })),
  };
}

test('lebar pecahan tepat di batas toleransi dianggap pas', () => {
  const cat = cloneWith({ id: 'pecahan', widthMm: 2.5 }, 2.5);
  expect(lengthStatus(strandOf('senar', 16, Array(67).fill('pecahan')), cat).state).toBe('pas'); // 167.5, selisih 2.5
  expect(lengthStatus(strandOf('senar', 16, Array(66).fill('pecahan')), cat).state).toBe('kurang'); // 165
});

test('galat pembulatan float tidak membuat status meleset', () => {
  const cat = cloneWith({ id: 'sepersepuluh', widthMm: 0.1 }, 0);
  expect(lengthStatus(strandOf('senar', 16, Array(1700).fill('sepersepuluh')), cat).state).toBe('pas');
});

test('tali tidak dikenal melempar galat', () => {
  expect(() => targetLengthMm(strandOf('tidak-ada', 16, []), sampleCatalog)).toThrow('tali tidak dikenal: tidak-ada');
});
