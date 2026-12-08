import { findBead } from './index';
import type { Catalog, Strand } from './types';

// Satu aturan "sementara habis": ada manik di gelang yang tidak tersedia.
export function hasUnavailableBead(strand: Strand, catalog: Catalog): boolean {
  return strand.items.some(it => !findBead(catalog, it.beadId).available);
}
