import type { ModelId } from '@/bracelet/pattern';

// Aturan harga [Keputusan pemilik 2026-12-10]: harga paket per model gelang (semua manik biasa sudah termasuk),
// ditambah harga tiap hiasan. Huruf dihitung per huruf. Hiasan yang punya priceIdr di katalog memakai harganya sendiri.
// Koleksi yang priceIdr-nya diisi memakai harga koleksi itu.
// null = harga belum ada; halaman menampilkan "harga dikonfirmasi admin".
export interface Harga {
  model: Record<ModelId, number | null>;
  hiasan: number;
  kartuFoto: number;
}

// CONTOH — ganti dengan harga asli dari pemilik. Angka penuh 10rb dan hiasan +3rb dari contoh pemilik (2026-12-10).
export const HARGA: Harga = {
  model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 },
  hiasan: 3000,
  kartuFoto: 0,
};
