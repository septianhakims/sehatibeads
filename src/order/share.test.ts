import { expect, test } from 'vitest';
import { sampleCatalog as cat } from '@/catalog/sample';
import { buildBase } from '@/bracelet/pattern';
import { strandOf } from '@/bracelet/test-utils';
import { decodeDesign, encodeDesign } from './share';

const ids = (s: { items: { beadId: string }[] }) => s.items.map(i => i.beadId);

test('desain satu gelang bertali bolak-balik utuh lewat link', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink', 'lilac'], 'seling', cat, undefined, 'blok');
  const r = decodeDesign(encodeDesign({ strands: [s], card: 'biasa' }), cat);
  if (!r.ok) throw new Error(r.reason);
  expect(r.design.card).toBe('biasa');
  expect(r.design.strands).toHaveLength(1);
  expect(r.design.strands[0].cordId).toBe('senar');
  expect(r.design.strands[0].wristCm).toBe(16);
  expect(ids(r.design.strands[0])).toEqual(ids(s));
});

test('couple dengan ukuran setengah cm, huruf, dan kartu foto bolak-balik utuh', () => {
  const nara = cat.collections.find(c => c.slug === 'nara')!.strand;
  const duo = cat.collections.find(c => c.slug === 'sehati-duo')!;
  const b = { ...duo.partner!, cordId: 'benang', wristCm: 17.5 };
  const r = decodeDesign(encodeDesign({ strands: [nara, b], card: 'foto' }), cat);
  if (!r.ok) throw new Error(r.reason);
  expect(r.design.card).toBe('foto');
  expect(ids(r.design.strands[0])).toEqual(ids(nara));
  expect(ids(r.design.strands[1])).toEqual(ids(b));
  expect(r.design.strands[1]).toMatchObject({ cordId: 'benang', wristCm: 17.5 });
});

test('link pendek: deretan manik yang sama diringkas', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink', 'lilac'], 'seling', cat, undefined, 'blok');
  expect(encodeDesign({ strands: [s], card: 'biasa' }).length).toBeLessThan(160);
});

test('link hanya memakai karakter aman untuk URL dan WhatsApp (tanpa * _ ~ spasi)', () => {
  for (const c of cat.collections) {
    const code = encodeDesign({ strands: c.partner ? [c.strand, c.partner] : [c.strand], card: 'biasa' });
    expect(code).toMatch(/^[a-z0-9\-.,:!]+$/);
  }
});

test('link rusak atau memakai manik yang tidak dikenal ditolak', () => {
  expect(decodeDesign('', cat).ok).toBe(false);
  expect(decodeDesign('asal-asalan', cat).ok).toBe(false);
  expect(decodeDesign('1!b!senar,16,pink:0', cat).ok).toBe(false);
  expect(decodeDesign('1!x!senar,16,pink', cat).ok).toBe(false);
  expect(decodeDesign('1!b!tidak-ada,16,pink', cat).ok).toBe(false);
  const r = decodeDesign('1!b!senar,16,pink.zamrud:3', cat);
  expect(r).toEqual({ ok: false, reason: 'Manik tidak dikenal: zamrud' });
});
