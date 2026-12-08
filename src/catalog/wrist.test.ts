import { sampleCatalog } from './sample';
import { formatCm, isValidWristCm, parseWristCm, snapWristCm, wristRangeText } from './wrist';

test('parseWristCm menerima koma atau titik', () => {
  expect(parseWristCm('15,5')).toBe(15.5);
  expect(parseWristCm(' 15.5 ')).toBe(15.5);
  expect(parseWristCm('16')).toBe(16);
  expect(parseWristCm('')).toBeNull();
  expect(parseWristCm('1a')).toBeNull();
  expect(parseWristCm('-3')).toBeNull();
});
test('snapWristCm: rentang dan langkah katalog', () => {
  expect(snapWristCm(15.4, sampleCatalog)).toBe(15.5);
  expect(snapWristCm(15.2, sampleCatalog)).toBe(15);
  expect(snapWristCm(12, sampleCatalog)).toBe(12);
  expect(snapWristCm(22, sampleCatalog)).toBe(22);
  expect(snapWristCm(11.9, sampleCatalog)).toBeNull();
  expect(snapWristCm(22.1, sampleCatalog)).toBeNull();
});
test('isValidWristCm', () => {
  expect(isValidWristCm(15.5, sampleCatalog)).toBe(true);
  expect(isValidWristCm(15.3, sampleCatalog)).toBe(false);
  expect(isValidWristCm(25, sampleCatalog)).toBe(false);
  expect(isValidWristCm(NaN, sampleCatalog)).toBe(false);
});
test('format', () => {
  expect(formatCm(15.5)).toBe('15,5');
  expect(wristRangeText(sampleCatalog)).toBe('Ukuran 12–22 cm');
});
