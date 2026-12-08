export const PHOTO_TYPE_ERROR = 'Pakai foto JPG atau PNG ya';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_ACCEPT = ACCEPTED.join(',');
const MAX_SIDE = 2500;
const JPEG_QUALITY = 0.9;

export function acceptImageType(mime: string): boolean {
  return ACCEPTED.includes(mime);
}

// Perkecil agar sisi terpanjang <= max; tidak pernah membesarkan.
export function fitWithin(w: number, h: number, max: number = MAX_SIDE): { w: number; h: number } {
  const longest = Math.max(w, h);
  if (longest <= max) return { w, h };
  const k = max / longest;
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

async function decode(file: File): Promise<{ source: CanvasImageSource; w: number; h: number; release: () => void }> {
  if (typeof createImageBitmap === 'function') {
    const bmp = await createImageBitmap(file);
    return { source: bmp, w: bmp.width, h: bmp.height, release: () => bmp.close() };
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { source: img, w: img.naturalWidth, h: img.naturalHeight, release: () => {} };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Decode, perkecil lewat canvas, simpan sebagai JPEG. Tidak diuji di jsdom (tanpa canvas).
export async function compressImage(file: File, max: number = MAX_SIDE): Promise<Blob> {
  const { source, w, h, release } = await decode(file);
  try {
    const size = fitWithin(w, h, max);
    const canvas = document.createElement('canvas');
    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas tidak tersedia');
    ctx.fillStyle = '#fff'; // JPEG tanpa alfa: PNG/WebP transparan jangan jadi hitam
    ctx.fillRect(0, 0, size.w, size.h);
    ctx.drawImage(source, 0, 0, size.w, size.h);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('gagal membuat JPEG'))), 'image/jpeg', JPEG_QUALITY);
    });
  } finally {
    release();
  }
}
