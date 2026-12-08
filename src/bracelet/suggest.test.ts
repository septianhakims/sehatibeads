import { sampleCatalog } from '@/catalog/sample';
import { lengthStatus } from './length';
import { suggestDesigns } from './suggest';

const base = { favoriteBeadId: 'pink', cordId: 'senar', wristCm: 16 };

test('suggestDesigns mengembalikan 3 strand pas', () => {
  const r = suggestDesigns({ vibe: 'kalem', ...base }, sampleCatalog);
  expect(r).toHaveLength(3);
  r.forEach(s => expect(lengthStatus(s, sampleCatalog).state).toBe('pas'));
});

test('suggestDesigns menyisipkan nama terpusat', () => {
  const [s] = suggestDesigns({ vibe: 'couple', ...base, name: 'nara' }, sampleCatalog);
  const ids = s.items.map(i => i.beadId);
  expect([ids.at(-2), ids.at(-1), ids[0], ids[1]]).toEqual(['huruf-n', 'huruf-a', 'huruf-r', 'huruf-a']);
});

test('suggestDesigns tidak memakai manik habis', () => {
  const r = suggestDesigns({ vibe: 'ceria', ...base }, sampleCatalog);
  r.forEach(s => expect(s.items.some(i => i.beadId === 'rose')).toBe(false));
});

test('suggestDesigns semua vibe pas dan tanpa manik habis', () => {
  for (const vibe of ['kalem', 'ceria', 'couple'] as const) {
    const r = suggestDesigns({ vibe, ...base }, sampleCatalog);
    expect(r).toHaveLength(3);
    r.forEach(s => {
      expect(lengthStatus(s, sampleCatalog).state).toBe('pas');
      expect(s.items.some(i => i.beadId === 'rose')).toBe(false);
    });
  }
});

test('suggestDesigns nama tak valid mengembalikan usulan tanpa nama', () => {
  const r = suggestDesigns({ vibe: 'kalem', ...base, name: '😀' }, sampleCatalog);
  expect(r).toHaveLength(3);
  r.forEach(s => expect(s.items.some(i => i.beadId.startsWith('huruf'))).toBe(false));
});

test('suggestDesigns favorit habis diganti manik dasar tersedia pertama', () => {
  const r = suggestDesigns({ vibe: 'kalem', ...base, favoriteBeadId: 'rose' }, sampleCatalog);
  r.forEach(s => expect(s.items.some(i => i.beadId === 'rose')).toBe(false));
  expect(r[0].items.some(i => i.beadId === 'pink')).toBe(true);
});
