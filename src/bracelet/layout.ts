import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { filledLengthMm } from './length';

export interface Placed { uid: string; beadId: string; x: number; y: number; sizePx: number; rotationDeg: number; }

// Hash FNV-1a 32-bit: deterministik, jadi rotasi tidak berubah antar render.
export function hashUid(uid: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < uid.length; i++) {
    h ^= uid.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

// Rotasi kecil dalam rentang [-8, 8] derajat.
export function rotationFor(uid: string): number {
  return (hashUid(uid) % 1601) / 100 - 8;
}

// Sudut batas sebelum item ke-i diukur dari kumulatif mm (dipakai juga untuk titik sisip).
// Sudut berkurang seiring indeks: di layar (y ke bawah) indeks naik berlawanan arah jarum jam,
// jadi di titik bawah urutan kiri ke kanan adalah akhir array, sambungan, lalu indeks 0.
// Ini cocok dengan insertWordCentered yang menaruh ceil(n/2) huruf pertama di akhir array.
export function angleAt(startAngleRad: number, cumulativeMm: number, totalMm: number): number {
  return startAngleRad - (2 * Math.PI * cumulativeMm) / totalMm;
}

// Pergeseran gambar cincin (mm) supaya deretan hiasan yang menempel di sambungan berpusat di tengah bawah.
// Deretan itu = hiasan berurutan di awal array (lebar b) ditambah yang di akhir array (lebar a), karena
// cincin menyambung. Pusatnya ada di (b - a)/2 dari sambungan. Tanpa ini, 3 hati yang diseret ke bawah
// menumpuk ke kanan, sebab item tidak bisa menyeberangi sambungan. Kata terpusat (a = b) tidak bergeser.
export function seamShiftMm(strand: Strand, catalog: Catalog): number {
  const items = strand.items;
  const width = (i: number) => findBead(catalog, items[i].beadId).widthMm;
  const isHiasan = (i: number) => findBead(catalog, items[i].beadId).layer === 'hiasan';
  let b = 0;
  let i = 0;
  while (i < items.length && isHiasan(i)) { b += width(i); i++; }
  if (i === items.length) return 0; // kosong, atau semuanya hiasan: tidak ada yang perlu dipusatkan
  let a = 0;
  for (let j = items.length - 1; j >= 0 && isHiasan(j); j--) a += width(j);
  return (b - a) / 2;
}

// Sudut sambungan (gap 0) di cincin: π/2 (bawah), diputar sejauh seamShiftMm.
export function ringStartAngle(strand: Strand, catalog: Catalog): number {
  const total = filledLengthMm(strand, catalog);
  return total > 0 ? Math.PI / 2 + (2 * Math.PI * seamShiftMm(strand, catalog)) / total : Math.PI / 2;
}

export function layoutRing(strand: Strand, catalog: Catalog, radiusPx: number, startAngleRad: number = ringStartAngle(strand, catalog)): Placed[] {
  const total = filledLengthMm(strand, catalog);
  if (total <= 0) return [];
  const pxPerMm = (2 * Math.PI * radiusPx) / total;
  let cumulative = 0;
  return strand.items.map(it => {
    const w = findBead(catalog, it.beadId).widthMm;
    const a = angleAt(startAngleRad, cumulative + w / 2, total);
    cumulative += w;
    return {
      uid: it.uid,
      beadId: it.beadId,
      x: radiusPx * Math.cos(a),
      y: radiusPx * Math.sin(a),
      sizePx: w * pxPerMm,
      rotationDeg: rotationFor(it.uid),
    };
  });
}

// Titik sisip paling atas cincin di layar: gap yang kumulatifnya paling dekat dengan setengah panjang
// (sambungan ada di bawah) ditambah pergeseran gambar cincin.
export function topGapIndex(strand: Strand, catalog: Catalog): number {
  const total = filledLengthMm(strand, catalog);
  const target = total / 2 + seamShiftMm(strand, catalog);
  let best = 0;
  let bestDiff = Infinity;
  let cumulative = 0;
  strand.items.forEach((it, i) => {
    const diff = Math.abs(cumulative - target);
    if (diff < bestDiff) { best = i; bestDiff = diff; }
    cumulative += findBead(catalog, it.beadId).widthMm;
  });
  return best;
}

// Indeks sudut terdekat dengan `angle` (radian), memperhitungkan lompatan di ±π; -1 bila kosong.
export function nearestByAngle(angles: number[], angle: number): number {
  let best = -1;
  let bestDiff = Infinity;
  angles.forEach((a, i) => {
    const d = Math.abs(Math.atan2(Math.sin(a - angle), Math.cos(a - angle)));
    if (d < bestDiff) { best = i; bestDiff = d; }
  });
  return best;
}
