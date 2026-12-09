import type { Catalog, Strand } from './types';
import { isValidWristCm } from './wrist';

export function validateCatalog(c: Catalog): string[] {
  const errors: string[] = [];
  const beadIds = new Set<string>();
  for (const b of c.beads) {
    if (beadIds.has(b.id)) errors.push(`id manik ganda: ${b.id}`);
    beadIds.add(b.id);
    if (!(b.widthMm > 0)) errors.push(`lebar manik tidak valid: ${b.id}`);
    if (b.category === 'huruf' && !/^[A-Z]$/.test(b.letter ?? '')) errors.push(`huruf tidak valid: ${b.id}`);
    // manik: dasar atau hiasan; tali kosong: selalu dasar; huruf, charm, bentuk: selalu hiasan.
    const layerOk = b.category === 'manik' || (b.category === 'tali' ? b.layer === 'dasar' : b.layer === 'hiasan');
    if (!layerOk) errors.push(`layer tidak sesuai kategori: ${b.id}`);
  }
  const cordIds = new Set<string>();
  for (const k of c.cords) {
    if (cordIds.has(k.id)) errors.push(`id tali ganda: ${k.id}`);
    cordIds.add(k.id);
  }
  const checkStrand = (label: string, strand: Strand) => {
    if (!cordIds.has(strand.cordId)) errors.push(`${label} memakai tali tidak dikenal: ${strand.cordId}`);
    for (const it of strand.items) {
      if (!beadIds.has(it.beadId)) errors.push(`${label} memakai manik tidak dikenal: ${it.beadId}`);
    }
  };
  for (const col of c.collections) {
    checkStrand(`koleksi ${col.slug}`, col.strand);
    if (col.partner) checkStrand(`koleksi ${col.slug}`, col.partner);
    for (const photo of col.photos) {
      if (!photo.startsWith('/koleksi/')) errors.push(`koleksi ${col.slug} memakai path foto tidak valid: ${photo}`);
    }
  }
  if (c.collectionHeaderPhoto !== null && !c.collectionHeaderPhoto.startsWith('/koleksi/')) {
    errors.push(`foto header tidak valid: ${c.collectionHeaderPhoto}`);
  }
  const inspirationSlugs = new Set<string>();
  for (const insp of c.inspirations) {
    if (inspirationSlugs.has(insp.slug)) errors.push(`slug inspirasi ganda: ${insp.slug}`);
    inspirationSlugs.add(insp.slug);
    checkStrand(`inspirasi ${insp.slug}`, insp.strand);
  }
  const { min, max, step } = c.wristRangeCm;
  if (!(min > 0 && max > min && step > 0)) {
    errors.push('rentang pergelangan tidak valid');
  } else {
    for (const cm of c.wristOptionsCm) {
      if (!isValidWristCm(cm, c)) errors.push(`ukuran pergelangan di luar rentang: ${cm}`);
    }
  }
  return errors;
}
