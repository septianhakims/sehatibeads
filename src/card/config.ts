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
