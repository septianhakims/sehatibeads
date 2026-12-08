import { findBead } from './index';
import type { Catalog, CollectionDesign, Strand } from './types';

// Satu aturan "sementara habis": ada manik di gelang yang tidak tersedia.
export function hasUnavailableBead(strand: Strand, catalog: Catalog): boolean {
  return strand.items.some(it => !findBead(catalog, it.beadId).available);
}

// Gelang koleksi tidak bisa dibuat bila ada manik habis atau talinya (tetap, ikut desain) habis.
function strandUnavailable(strand: Strand, catalog: Catalog): boolean {
  return hasUnavailableBead(strand, catalog) || catalog.cords.find(c => c.id === strand.cordId)?.available !== true;
}

// Produk couple habis bila salah satu gelangnya tidak bisa dibuat.
export function designUnavailable(design: CollectionDesign, catalog: Catalog): boolean {
  return strandUnavailable(design.strand, catalog) || (design.partner !== undefined && strandUnavailable(design.partner, catalog));
}
