// CONTOH — ganti dengan ukuran kartu asli
export const CARD = { widthMm: 60, heightMm: 90, holeTopMm: 6, photoDiameterMm: 40 } as const;

// CONTOH — ganti dengan tata letak kartu asli (proporsi mockup alur-v1.html langkah 4: kartu 126x178)
export const CARD_LAYOUT = {
  holeWidthMm: 5,
  holeHeightMm: 2.4,
  photoTopRatio: 22 / 178,       // terhadap tinggi kartu
  ringTopRatio: 56 / 178,        // terhadap tinggi kartu
  ringWidthRatio: 96 / 126,      // diameter gelang terhadap lebar kartu (single)
  coupleRingWidthRatio: 0.56,    // diameter tiap gelang pada couple
  captionGapMm: 2,               // jarak teks di bawah dasar gelang
  captionHeightMm: 8,            // tinggi satu baris teks, agar tidak keluar kartu
  coupleOverlapRatio: 0.1,       // tumpang tindih terhadap diameter gelang
} as const;

// Kartu biasa: desain bawaan Sehati Beads. Gelang dililit lewat dua takik samping, jadi dari depan
// tampil separuh gelang yang melendut karena gravitasi. Gambar public/kartu/kartu-biasa.webp dipotong
// dari assets/kartu/kartu-biasa-sumber.jpg (kartu 1351 x 1297 px) lewat scripts/proses-kartu-biasa.py; posisi di bawah
// diukur dari gambar itu. [Keputusan pemilik, 2026-12-08] Takik dipindah ke celah antara logo dan tulisan (y 790),
// jadi gelang tergantung di bawah "sehati beads" dan di atas "Thank you…"; kartu fisik dipotong di tinggi yang sama.
// [Menunggu data] lebar kartu asli; sementara 90 mm.
export const KARTU_BIASA = {
  image: '/kartu/kartu-biasa.webp',
  widthMm: 90,
  aspect: 1297 / 1351,                          // tinggi / lebar
  notchLeft: { x: 51 / 1351, y: 790 / 1297 },   // ujung takik, relatif terhadap lebar / tinggi kartu
  notchRight: { x: 1299 / 1351, y: 790 / 1297 },
  holeY: 122 / 1297,                            // pusat lubang gantung, relatif terhadap tinggi kartu
  notchSlope: 49 / 135,                         // sisi V takik: geser keluar per geser vertikal
  minSagMm: 2,                                  // lendut minimal saat tali elastis tertarik
  previewWidthPx: 330,
} as const;

// Pouch kemasan untuk animasi /kemas: pouch zip dengan lubang gantung bulat, depan plastik bening, belakang holografik.
// [Menunggu data] ukuran pouch asli; sementara 11 × 16 cm. Jarak diukur dari tepi atas pouch.
export const POUCH = {
  widthMm: 110,
  heightMm: 160,
  sealMm: 5,          // lebar segel samping dan bawah
  zipFromTopMm: 20,
  holeFromTopMm: 8,   // pusat lubang gantung
  holeRadiusMm: 4,
} as const;
