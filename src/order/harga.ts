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

// Harga model menunggu daftar harga asli dari pemilik [Keputusan pemilik 2026-12-10: harga contoh tidak tampil
// di production]. Selama null, semua halaman menampilkan "harga dikonfirmasi admin".
// Contoh dari pemilik untuk diuji: penuh 10rb, hiasan +3rb (tes memakai angka ini lewat vi.mock).
export const HARGA: Harga = {
  model: { penuh: null, blok: null, titik: null, jarak: null },
  hiasan: 3000,
  kartuFoto: 0,
};
