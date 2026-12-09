import { sampleCatalog } from './sample';
import type { Bead, Catalog, Strand } from './types';

export * from './types';
export { validateCatalog } from './validate';
export { formatCm, isValidWristCm, parseWristCm, snapWristCm, wristRangeText } from './wrist';

export function getCatalog(): Catalog {
  return sampleCatalog;
}

export function findBead(catalog: Catalog, id: string): Bead {
  const bead = catalog.beads.find(b => b.id === id);
  if (!bead) throw new Error(`manik tidak dikenal: ${id}`);
  return bead;
}

export function makeUid(): string {
  return crypto.randomUUID();
}

// Potongan tali kosong (lapis dasar, tanpa manik).
export function isTali(bead: Bead): boolean {
  return bead.category === 'tali';
}

// Tali kosong yang bisa dipakai, kalau katalog punya.
export function taliBead(catalog: Catalog): Bead | undefined {
  return catalog.beads.find(b => isTali(b) && b.available);
}

// Manik dasar berwarna (lapis dasar tanpa tali kosong), termasuk yang sedang habis.
export function colorBeads(catalog: Catalog): Bead[] {
  return catalog.beads.filter(b => b.layer === 'dasar' && !isTali(b));
}

// Gelang punya minimal satu manik sungguhan; gelang yang cuma tali dianggap kosong.
export function hasBeads(strand: Strand, catalog: Catalog): boolean {
  return strand.items.some(it => !isTali(findBead(catalog, it.beadId)));
}
