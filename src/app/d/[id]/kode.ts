import { cacheLife } from 'next/cache';
import { isShortId } from '@/order/shortLink';
import { loadKode } from '@/order/store';

// Kode desain di balik /d/<id>. id diturunkan dari kodenya, jadi isinya tidak pernah berubah:
// yang ketemu disimpan lama. Yang belum ketemu hanya sebentar, kalau-kalau baru saja disimpan.
async function cachedKode(id: string): Promise<string | null> {
  'use cache';
  const kode = await loadKode(id);
  if (kode === null) {
    cacheLife('minutes');
    return null;
  }
  cacheLife('max');
  return kode;
}

// id yang bentuknya salah tidak pernah ke database (dan tidak memenuhi cache).
// Huruf besar diterima: pembeli menulis kode desain kapital di catatan pesanan Shopee.
export async function kodeFor(id: string): Promise<string | null> {
  const lower = id.toLowerCase();
  return isShortId(lower) ? cachedKode(lower) : null;
}
