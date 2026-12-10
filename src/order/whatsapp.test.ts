import { expect, test } from 'vitest';
import { sampleCatalog as cat } from '@/catalog/sample';
import { buildBase } from '@/bracelet/pattern';
import { strandOf } from '@/bracelet/test-utils';
import { ADMIN_WHATSAPP } from './config';
import { orderMessage, whatsappLink } from './whatsapp';

const URL_DESAIN = 'https://contoh.test/desain#1!b!senar,16,pink';

test('nomor admin dalam format internasional untuk wa.me', () => {
  expect(ADMIN_WHATSAPP).toBe('6281535400881');
  const link = whatsappLink('Halo & salam');
  expect(link).toBe('https://wa.me/6281535400881?text=Halo%20%26%20salam');
});

test('pesan koleksi: nama koleksi, tali, ukuran, hiasan, kartu, dan link desain', () => {
  const nara = cat.collections.find(c => c.slug === 'nara')!.strand;
  const text = orderMessage({ mode: 'single', strands: [nara], card: { kind: 'biasa' }, source: { kind: 'koleksi', slug: 'nara' } }, cat, URL_DESAIN);
  expect(text).toContain('Halo Sehati Beads!');
  expect(text).toContain('Koleksi "Nara"');
  expect(text).toContain('Tali senar elastis · 16 cm');
  expect(text).toContain('Hiasan: Hati, "NARA"'); // huruf di sambungan tetap terbaca utuh
  expect(text).toContain('Kartu biasa');
  expect(text).toContain(`Lihat desain: ${URL_DESAIN}`);
});

test('pesan rakit sendiri bertali menyebut modelnya; kartu foto minta fotonya dikirim di chat', () => {
  const s = buildBase(strandOf('benang', 15, []), ['pink', 'lilac'], 'seling', cat, undefined, 'titik');
  const text = orderMessage({ mode: 'single', strands: [s], card: { kind: 'foto' }, source: { kind: 'nol' } }, cat, URL_DESAIN);
  expect(text).toContain('Rakit sendiri');
  expect(text).toContain('Tali benang · 15 cm · Tiga titik');
  expect(text).toContain('Kartu foto (fotonya aku kirim di chat ini)');
  expect(text).not.toContain('Hiasan:');
});

test('pesan couple: rincian dan hiasan per gelang', () => {
  const duo = cat.collections.find(c => c.slug === 'sehati-duo')!;
  const text = orderMessage({ mode: 'couple', strands: [duo.strand, duo.partner!], card: { kind: 'biasa' }, source: { kind: 'koleksi', slug: 'sehati-duo' } }, cat, URL_DESAIN);
  expect(text).toContain('Gelang 1: Tali senar elastis · 16 cm');
  expect(text).toContain('Gelang 2: Tali senar elastis · 16 cm');
  expect(text).toContain('Hiasan: Hati');
});

test('pesan menyebut total harga dan kode desain untuk dicocokkan dengan pesanan Shopee', () => {
  const s = strandOf('senar', 16, ['pink', 'krem', 'hati', 'mutiara']);
  const order = { mode: 'single' as const, strands: [s], card: { kind: 'biasa' as const }, source: { kind: 'nol' as const } };
  const harga = { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 };
  const text = orderMessage(order, cat, URL_DESAIN, { kodeDesain: 'X7K2QP9A', harga });
  expect(text).toContain('Total: Rp13.000');
  expect(text).toContain('Kode desain: X7K2QP9A');
  const tanpaHarga = orderMessage(order, cat, URL_DESAIN, { harga: { ...harga, model: { ...harga.model, penuh: null } } });
  expect(tanpaHarga).toContain('Harga: dikonfirmasi admin');
  expect(tanpaHarga).not.toContain('Kode desain:');
});
