// Video animasi kemas (spec 7.7): maid kecil menurunkan kartu putih polos ke pouch, lalu menutup zip.
// Kartu biasa berisi gelang customer ditempel di atas kartu putih itu, mengikuti geraknya per frame.
// Semua ukuran dalam piksel video (768 x 1344). Sumber: video AI pemilik (2026-12-10), dikompres ke H.264
// (crf 27, tanpa suara, faststart) dengan ffmpeg; frame pertama disimpan sebagai poster.

export const PACK_VIDEO = {
  src: '/kemas/kemas.mp4',
  poster: '/kemas/kemas-awal.webp',
  width: 768,
  height: 1344,
  fps: 24,
  /** Kartu putih di video: kiri, lebar, tinggi, sudut, dan jarak pusat lubangnya dari tepi atas. */
  tag: { left: 175, width: 416, height: 433, radius: 4, holeY: 35 },
  /**
   * Tepi atas kartu putih per frame, diukur dari videonya (deretan piksel terang netral di kolom x = 480).
   * Frame terakhir di daftar = kartu sudah diam di dalam pouch, dipakai untuk sisa video.
   */
  top: [
    22, 25, 29, 34, 38, 44, 50, 55, 61, 67, 77, 83, 88, 94, 103, 108, 113, 118, 128, 132, 136, 141, 151, 156,
    161, 166, 177, 182, 188, 193, 203, 208, 213, 220, 231, 237, 243, 248, 258, 264, 268, 274, 284, 290, 295, 300, 309, 316,
    322, 328, 339, 345, 352, 358, 369, 374, 381, 387, 396, 403, 409, 416, 425, 432, 440, 447, 455, 463, 469, 478, 487, 494,
    498, 507, 519, 525, 531, 538, 549, 555, 561, 567, 577, 585, 590, 598, 609, 616, 623, 629, 640, 647, 654, 661, 672, 679,
    685, 692, 706, 712, 713,
  ],
} as const;

/** Tepi atas kartu pada waktu video t (detik). t dari requestVideoFrameCallback = awal frame yang tampil. */
export function cardTopAt(t: number): number {
  const { top, fps } = PACK_VIDEO;
  const frame = Math.floor(t * fps + 1e-3);
  return top[Math.min(top.length - 1, Math.max(0, frame))];
}

/** Unduh video lebih dulu (dipanggil di langkah kartu), supaya /kemas langsung bisa diputar dari cache. */
export function preloadPackVideo(): void {
  fetch(PACK_VIDEO.src).catch(() => {});
}
