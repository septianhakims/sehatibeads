import type { Bead, Catalog, CollectionDesign, InspirationDesign, StrandItem } from './types';

// Gambar manik dirender dari model 3D yang sama dengan animasi kemas (scripts/render-manik-3d.mjs).
// Render ulang setiap manik berubah. Nanti diganti foto manik asli dari pemilik (spec 9).
const img = (id: string) => `/beads/3d/${id}.webp`;

// CONTOH — ganti dengan data asli
const baseBeads: Bead[] = ([
  ['pink', 'Pink', '#F7B6C6', 'warna', true],
  ['mutiara', 'Mutiara', '#FDFDFD', 'netral', true],
  ['krem', 'Krem', '#E8DCCB', 'netral', true],
  ['lilac', 'Lilac', '#D9C3E6', 'warna', true],
  ['biru', 'Biru', '#BFD9F2', 'warna', true],
  ['kuning', 'Kuning', '#F9E3A3', 'warna', true],
  ['rose', 'Rose', '#E58AA3', 'warna', false],
  ['mint', 'Mint', '#C8E6D6', 'warna', true],
] as const).map(([id, name, tone, mood, available]) => ({
  id, name, layer: 'dasar', category: 'manik', widthMm: 3, image: img(id), tone, mood, priceIdr: null, available,
}));

// Potongan tali kosong selebar satu manik dasar. Tidak punya gambar: tampilannya mengikuti warna tali gelang.
// [Keputusan pemilik 2026-12-09] Gelang boleh tidak penuh manik; bagian kosongnya tali polos.
const taliKosong: Bead = {
  id: 'tali', name: 'Tali kosong', layer: 'dasar', category: 'tali', widthMm: 3, image: '', tone: '#EDEDED', mood: 'netral', priceIdr: null, available: true,
};

// CONTOH — ganti dengan data asli
const letterBeads: Bead[] = Array.from({ length: 26 }, (_, i) => {
  const letter = String.fromCharCode(65 + i);
  const id = `huruf-${letter.toLowerCase()}`;
  return {
    id, name: `Huruf ${letter}`, layer: 'hiasan', category: 'huruf', widthMm: 6, image: img(id),
    tone: '#FFFFFF', mood: 'netral', letter, priceIdr: null, available: true,
  } satisfies Bead;
});

// CONTOH — ganti dengan data asli
const ornamentBeads: Bead[] = [
  { id: 'hati', name: 'Hati', layer: 'hiasan', category: 'charm', widthMm: 8, image: img('hati'), tone: '#EE8DB0', mood: 'warna', priceIdr: null, available: true },
  { id: 'ikan', name: 'Ikan', layer: 'hiasan', category: 'bentuk', widthMm: 10, image: img('ikan'), tone: '#BFD9F2', mood: 'warna', priceIdr: null, available: true },
  { id: 'bintang', name: 'Bintang', layer: 'hiasan', category: 'bentuk', widthMm: 7, image: img('bintang'), tone: '#F9E3A3', mood: 'warna', priceIdr: null, available: true },
  { id: 'mutiara-besar', name: 'Mutiara besar', layer: 'hiasan', category: 'manik', widthMm: 6, image: img('mutiara-besar'), tone: '#FDFDFD', mood: 'netral', priceIdr: null, available: true },
];

// CONTOH — ganti dengan data asli
// group: [indeks-indeks item dalam grup, groupId]
const items = (slug: string, ids: string[], group?: [number[], string]): StrandItem[] =>
  ids.map((beadId, i) => {
    const item: StrandItem = { uid: `${slug}-${i}`, beadId };
    if (group && group[0].includes(i)) item.groupId = group[1];
    return item;
  });

const repeat = (pattern: string[], n: number) => Array.from({ length: n }, (_, i) => pattern[i % pattern.length]);

// CONTOH — ganti dengan data asli
// Tiap koleksi: total lebar 170 mm (16 cm x 10 + kelonggaran 10).
const collections: CollectionDesign[] = [
  {
    // hati 8 + 54 manik x 3 = 170
    slug: 'peony', name: 'Peony', description: 'Pink dan lilac lembut dengan satu hati di tengah.',
    strand: {
      cordId: 'senar', wristCm: 16,
      items: items('peony', [...repeat(['pink', 'lilac', 'mutiara'], 27), 'hati', ...repeat(['pink', 'lilac', 'mutiara'], 27)]),
    },
    priceIdr: null, photos: [],
  },
  {
    // bintang 7 + ikan 10 + 51 manik x 3 = 170
    slug: 'cloud', name: 'Cloud', description: 'Mutiara dan biru langit dengan sentuhan rose, bintang, dan ikan.',
    strand: {
      cordId: 'senar', wristCm: 16,
      items: items('cloud', [
        ...repeat(['mutiara', 'biru', 'rose'], 25), 'bintang', 'ikan', ...repeat(['mutiara', 'biru', 'rose'], 26),
      ]),
    },
    priceIdr: null, photos: [],
  },
  {
    // N A R A (4 x 6) + hati 8 + 46 manik x 3 = 170
    // Kata terpusat di sambungan seperti insertWordCentered: "R A" di awal array, "N A" di akhir.
    slug: 'nara', name: 'Nara', description: 'Nama NARA dirangkai di antara manik krem dan mint.',
    strand: {
      cordId: 'senar', wristCm: 16,
      items: items('nara', [
        'huruf-r', 'huruf-a', ...repeat(['krem', 'mint'], 23), 'hati', ...repeat(['krem', 'mint'], 23), 'huruf-n', 'huruf-a',
      ], [[0, 1, 49, 50], 'nara-nama']),
    },
    priceIdr: null, photos: [],
  },
  {
    // Gelang 1: hati 8 + 54 manik x 3 = 170. Gelang 2 ditulis tangan dengan warna lain, bukan hasil makePartner.
    slug: 'sehati-duo', name: 'Sehati Duo', description: 'Sepasang gelang couple: pink-lilac dan biru-mint, sama-sama berhati.',
    strand: {
      cordId: 'senar', wristCm: 16,
      items: items('sehati-duo-1', [...repeat(['pink', 'mutiara', 'lilac'], 27), 'hati', ...repeat(['pink', 'mutiara', 'lilac'], 27)]),
    },
    partner: {
      cordId: 'senar', wristCm: 16,
      items: items('sehati-duo-2', [...repeat(['biru', 'mutiara', 'mint'], 27), 'hati', ...repeat(['biru', 'mutiara', 'mint'], 27)]),
    },
    priceIdr: null, photos: [],
  },
];

// CONTOH — ganti dengan data asli
// Contoh desain yang bisa diubah pelanggan; terpisah dari koleksi. Semua 170 mm (16 cm, senar), manik tersedia.
const inspirations: InspirationDesign[] = [
  {
    // hati 8 + 54 manik x 3 = 170
    slug: 'manis', name: 'Manis',
    strand: { cordId: 'senar', wristCm: 16, items: items('manis', [...repeat(['pink', 'krem', 'mutiara'], 27), 'hati', ...repeat(['pink', 'krem', 'mutiara'], 27)]) },
  },
  {
    // bintang 7 + ikan 10 + 51 manik x 3 = 170
    slug: 'laut', name: 'Laut',
    strand: { cordId: 'senar', wristCm: 16, items: items('laut', [...repeat(['biru', 'mutiara', 'mint'], 25), 'bintang', 'ikan', ...repeat(['biru', 'mutiara', 'mint'], 26)]) },
  },
  {
    // mutiara besar 6 + hati 8 + 52 manik x 3 = 170
    slug: 'senja', name: 'Senja',
    strand: { cordId: 'senar', wristCm: 16, items: items('senja', [...repeat(['kuning', 'pink', 'lilac'], 26), 'mutiara-besar', 'hati', ...repeat(['kuning', 'pink', 'lilac'], 26)]) },
  },
];

// CONTOH — ganti dengan data asli
export const sampleCatalog: Catalog = {
  beads: [...baseBeads, taliKosong, ...letterBeads, ...ornamentBeads],
  cords: [
    { id: 'senar', name: 'Tali senar elastis', note: 'Lentur, mudah dipakai dan dilepas', allowanceMm: 10, toleranceMm: 3, swatch: '#EDEDED', available: true },
    { id: 'benang', name: 'Tali benang', note: 'Lembut, pas untuk gelang tipis', allowanceMm: 20, toleranceMm: 3, swatch: '#F7C3D3', available: true },
  ],
  collections,
  collectionHeaderPhoto: null, // '/koleksi/header.jpg' setelah foto asli ada
  inspirations,
  wristOptionsCm: [14, 15, 16, 17, 18],
  // CONTOH — ganti dengan data asli
  wristRangeCm: { min: 12, max: 22, step: 0.5 },
};
