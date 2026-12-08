export type BeadLayer = 'dasar' | 'hiasan';
export type BeadCategory = 'manik' | 'huruf' | 'charm' | 'bentuk';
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
export interface CollectionDesign { slug: string; name: string; description: string; strand: Strand; priceIdr: number | null; }
export interface Catalog {
  beads: Bead[]; cords: Cord[]; collections: CollectionDesign[];
  wristOptionsCm: number[];                                // pilihan cepat (chip)
  wristRangeCm: { min: number; max: number; step: number }; // batas "Ukuran lain", dalam cm
}
