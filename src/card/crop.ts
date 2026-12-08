import type { CSSProperties } from 'react';

// Model crop kartu foto: { x, y, zoom }.
// x dan y = geser pusat foto dari pusat lingkaran, dalam PECAHAN DIAMETER lingkaran
// (x = 0.1 berarti foto bergeser 10% diameter ke kanan). Karena relatif terhadap diameter,
// nilai yang sama berlaku untuk pemotong (PhotoCropper) dan pratinjau kartu (CardPreview).
// zoom = 1..3, dikalikan pada ukuran "cover" (sisi pendek foto = diameter).
export interface Crop { x: number; y: number; zoom: number }

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 3;

// Ukuran foto pada zoom 1 dalam pecahan diameter. Ukuran asli belum diketahui: anggap persegi.
export function coverSize(natW: number, natH: number): { w: number; h: number } {
  if (!(natW > 0 && natH > 0)) return { w: 1, h: 1 };
  const short = Math.min(natW, natH);
  return { w: natW / short, h: natH / short };
}

// Batas geser per sumbu (pecahan diameter): setengah bagian foto yang meluber di luar lingkaran.
export function cropLimits(natW: number, natH: number, zoom: number): { x: number; y: number } {
  const c = coverSize(natW, natH);
  return { x: (c.w * zoom - 1) / 2, y: (c.h * zoom - 1) / 2 };
}

const clamp = (v: number, lim: number) => Math.min(lim, Math.max(-lim, v));

// Foto selalu menutupi lingkaran.
export function clampCrop(crop: Crop, natW: number, natH: number): Crop {
  const zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, crop.zoom));
  const lim = cropLimits(natW, natH, zoom);
  return { zoom, x: clamp(crop.x, lim.x), y: clamp(crop.y, lim.y) };
}

// Gaya <img> di dalam lingkaran berdiameter d px (wadah harus relative/absolute dan overflow-hidden).
export function photoStyle(crop: Crop, natW: number, natH: number, d: number): CSSProperties {
  const c = coverSize(natW, natH);
  return {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: c.w * d,
    height: c.h * d,
    maxWidth: 'none',
    transform: `translate(-50%, -50%) translate(${crop.x * d}px, ${crop.y * d}px) scale(${crop.zoom})`,
  };
}
