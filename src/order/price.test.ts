import { expect, test } from 'vitest';
import { sampleCatalog as cat } from '@/catalog/sample';
import type { Catalog } from '@/catalog';
import { strandOf } from '@/bracelet/test-utils';
import type { Harga } from './harga';
import { collectionPrice, orderQuote, priceText, rupiah, strandQuote } from './price';

const H: Harga = { model: { penuh: 10000, blok: 8000, titik: 9000, jarak: 9500 }, hiasan: 3000, kartuFoto: 0 };
const withBead = (id: string, priceIdr: number): Catalog => ({ ...cat, beads: cat.beads.map(b => (b.id === id ? { ...b, priceIdr } : b)) });
const withCollection = (slug: string, priceIdr: number): Catalog => ({ ...cat, collections: cat.collections.map(c => (c.slug === slug ? { ...c, priceIdr } : c)) });

test('rupiah: format Indonesia', () => {
  expect(rupiah(16000)).toBe('Rp16.000');
  expect(rupiah(3000)).toBe('Rp3.000');
});

test('priceText: rupiah, atau dikonfirmasi admin kalau belum ada harga', () => {
  expect(priceText(13000)).toBe('Rp13.000');
  expect(priceText(null)).toBe('harga dikonfirmasi admin');
});

test('gelang penuh manik tanpa hiasan: harga modelnya saja', () => {
  const q = strandQuote(strandOf('senar', 16, ['pink', 'krem', 'mutiara']), cat, H)!;
  expect(q.lines).toEqual([{ label: 'Penuh manik', amount: 10000 }]);
  expect(q.total).toBe(10000);
});

test('tiap hiasan menambah harga, huruf dihitung per huruf', () => {
  const q = strandQuote(strandOf('senar', 16, ['pink', 'hati', 'huruf-a', 'huruf-b', 'pink']), cat, H)!;
  expect(q.lines).toEqual([{ label: 'Penuh manik', amount: 10000 }, { label: '3 hiasan', amount: 9000 }]);
  expect(q.total).toBe(19000);
});

test('hiasan yang punya harga sendiri di katalog memakai harganya', () => {
  const q = strandQuote(strandOf('senar', 16, ['pink', 'hati', 'huruf-a']), withBead('hati', 5000), H)!;
  expect(q.total).toBe(10000 + 5000 + 3000);
});

test('harga model mengikuti bentuk gelang (ada tali kosong)', () => {
  const q = strandQuote(strandOf('senar', 16, ['pink', 'pink', 'tali', 'tali', 'tali', 'tali']), cat, H)!;
  expect(q.lines[0]).toEqual({ label: 'Satu blok', amount: 8000 });
});

test('couple: dua gelang dijumlah, baris diberi nomor gelang', () => {
  const q = orderQuote(
    { strands: [strandOf('senar', 16, ['pink', 'hati']), strandOf('senar', 16, ['krem'])], card: { kind: 'biasa' }, source: { kind: 'nol' } },
    cat, H,
  )!;
  expect(q.lines).toEqual([
    { label: 'Gelang 1 · Penuh manik', amount: 10000 },
    { label: 'Gelang 1 · 1 hiasan', amount: 3000 },
    { label: 'Gelang 2 · Penuh manik', amount: 10000 },
  ]);
  expect(q.total).toBe(23000);
});

test('kartu foto berbayar jadi baris sendiri; kartu biasa gratis', () => {
  const order = { strands: [strandOf('senar', 16, ['pink'])], source: { kind: 'nol' } as const };
  const foto = orderQuote({ ...order, card: { kind: 'foto' } }, cat, { ...H, kartuFoto: 2000 })!;
  expect(foto.lines).toContainEqual({ label: 'Kartu foto', amount: 2000 });
  expect(foto.total).toBe(12000);
  expect(orderQuote({ ...order, card: { kind: 'biasa' } }, cat, { ...H, kartuFoto: 2000 })!.total).toBe(10000);
});

test('koleksi yang sudah berharga memakai harga koleksinya', () => {
  const custom = withCollection('peony', 25000);
  const peony = custom.collections.find(c => c.slug === 'peony')!;
  const q = orderQuote({ strands: [peony.strand], card: { kind: 'biasa' }, source: { kind: 'koleksi', slug: 'peony' } }, custom, H)!;
  expect(q.lines).toEqual([{ label: 'Koleksi Peony', amount: 25000 }]);
  expect(q.total).toBe(25000);
});

test('harga model belum diisi: tidak ada harga (null)', () => {
  const kosong: Harga = { ...H, model: { ...H.model, penuh: null } };
  expect(strandQuote(strandOf('senar', 16, ['pink']), cat, kosong)).toBeNull();
  expect(orderQuote({ strands: [strandOf('senar', 16, ['pink'])], card: { kind: 'biasa' }, source: { kind: 'nol' } }, cat, kosong)).toBeNull();
});

test('collectionPrice: harga koleksi kalau ada, kalau tidak dihitung dari desainnya (couple dua gelang)', () => {
  const duo = cat.collections.find(c => c.slug === 'sehati-duo')!;
  expect(collectionPrice(duo, cat, H)).toBe(strandQuote(duo.strand, cat, H)!.total + strandQuote(duo.partner!, cat, H)!.total);
  expect(collectionPrice(withCollection('peony', 25000).collections.find(c => c.slug === 'peony')!, cat, H)).toBe(25000);
});
