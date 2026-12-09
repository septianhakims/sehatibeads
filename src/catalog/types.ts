export type BeadLayer = 'dasar' | 'hiasan';
// 'tali' = potongan tali kosong tanpa manik (lapis dasar); dipakai untuk gelang yang tidak penuh manik.
export type BeadCategory = 'manik' | 'huruf' | 'charm' | 'bentuk' | 'tali';
export interface Bead {
  id: string; name: string; layer: BeadLayer; category: BeadCategory;
  widthMm: number; image: string; tone: string;      // tone = hex untuk tampilan kecil
  mood: 'netral' | 'warna';                          // dipakai "Bantu aku pilih"
  letter?: string;                                   // hanya kategori 'huruf', satu huruf kapital A–Z
  priceIdr: number | null; available: boolean;
}
export interface Cord { id: string; name: string; note: string; allowanceMm: number; toleranceMm: number; swatch: string; available: boolean; }
export interface StrandItem { uid: string; beadId: string; groupId?: string; }
export interface Strand { cordId: string; wristCm: number; items: StrandItem[]; }
// Produk jadi dengan foto asli. `strand` (Gelang 1) dipakai untuk pratinjau kartu dan produksi, tidak ditampilkan sebagai daftar manik.
// `partner` hanya ada di produk couple (Gelang 2, desain tetap). `photos[0]` = sampul; boleh kosong sampai foto asli ada.
export interface CollectionDesign {
  slug: string; name: string; description: string; strand: Strand; priceIdr: number | null;
  photos: string[]; partner?: Strand;
}
// Contoh desain terpisah dari koleksi; pelanggan boleh mengubahnya di editor.
export interface InspirationDesign { slug: string; name: string; strand: Strand; }
export interface Catalog {
  beads: Bead[]; cords: Cord[]; collections: CollectionDesign[];
  collectionHeaderPhoto: string | null;                    // '/koleksi/header.jpg' bila ada
  inspirations: InspirationDesign[];
  wristOptionsCm: number[];                                // pilihan cepat (chip)
  wristRangeCm: { min: number; max: number; step: number }; // batas "Ukuran lain", dalam cm
}
