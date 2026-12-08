import { sampleCatalog } from './sample';
import type { Bead, Catalog } from './types';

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
