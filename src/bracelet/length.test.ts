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
