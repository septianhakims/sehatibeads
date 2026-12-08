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
// dari assets/kartu/kartu-biasa-sumber.jpg (kartu 1351 x 1297 px); posisi di bawah diukur dari gambar itu.
// [Menunggu data] lebar kartu asli; sementara 90 mm.
export const KARTU_BIASA = {
  image: '/kartu/kartu-biasa.webp',
  widthMm: 90,
  aspect: 1297 / 1351,                          // tinggi / lebar
  notchLeft: { x: 51 / 1351, y: 648 / 1297 },   // ujung takik, relatif terhadap lebar / tinggi kartu
  notchRight: { x: 1299 / 1351, y: 648 / 1297 },
  notchSlope: 49 / 135,                         // sisi V takik: geser keluar per geser vertikal
  minSagMm: 2,                                  // lendut minimal saat tali elastis tertarik
  previewWidthPx: 330,
} as const;
