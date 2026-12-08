import { findBead } from './index';
import type { Catalog, CollectionDesign, Strand } from './types';

// Satu aturan "sementara habis": ada manik di gelang yang tidak tersedia.
export function hasUnavailableBead(strand: Strand, catalog: Catalog): boolean {
  return strand.items.some(it => !findBead(catalog, it.beadId).available);
}

// Produk couple habis bila salah satu gelangnya punya manik yang tidak tersedia.
export function designUnavailable(design: CollectionDesign, catalog: Catalog): boolean {
  return hasUnavailableBead(design.strand, catalog) || (design.partner !== undefined && hasUnavailableBead(design.partner, catalog));
}
