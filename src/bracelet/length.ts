import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';

export type LengthState = 'kurang' | 'pas' | 'lebih';

function findCord(strand: Strand, catalog: Catalog) {
  const cord = catalog.cords.find(c => c.id === strand.cordId);
  if (!cord) throw new Error(`tali tidak dikenal: ${strand.cordId}`);
  return cord;
}

// Panjang target = ukuran pergelangan (cm -> mm) + kelonggaran tali.
export function targetLengthMm(strand: Strand, catalog: Catalog): number {
  return strand.wristCm * 10 + findCord(strand, catalog).allowanceMm;
}

// Panjang terisi = jumlah lebar semua manik yang terpasang.
export function filledLengthMm(strand: Strand, catalog: Catalog): number {
  return strand.items.reduce((sum, it) => sum + findBead(catalog, it.beadId).widthMm, 0);
}

// Pas bila selisih mutlak tidak lebih dari toleransi tali (batas inklusif).
export function lengthStatus(strand: Strand, catalog: Catalog): { filledMm: number; targetMm: number; state: LengthState } {
  const filledMm = filledLengthMm(strand, catalog);
  const targetMm = targetLengthMm(strand, catalog);
  const { toleranceMm } = findCord(strand, catalog);
  const diff = filledMm - targetMm;
  const state: LengthState = Math.abs(diff) <= toleranceMm + 1e-6 ? 'pas' : diff < 0 ? 'kurang' : 'lebih';
  return { filledMm, targetMm, state };
}
