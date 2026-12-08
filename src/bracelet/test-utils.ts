import { makeUid } from '@/catalog';
import type { Strand, StrandItem } from '@/catalog';

// Hanya untuk tes: dipakai semua tes gelang.
export function strandOf(cordId: string, wristCm: number, beadIds: string[]): Strand {
  return {
    cordId,
    wristCm,
    items: beadIds.map((beadId, i) => ({ uid: `${beadId}-${i}`, beadId })),
  };
}

export function item(beadId: string): StrandItem {
  return { uid: makeUid(), beadId };
}
