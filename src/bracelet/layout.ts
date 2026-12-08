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

export function layoutRing(strand: Strand, catalog: Catalog, radiusPx: number, startAngleRad: number = Math.PI / 2): Placed[] {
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
