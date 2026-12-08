import type { Catalog } from './types';
import { isValidWristCm } from './wrist';

export function validateCatalog(c: Catalog): string[] {
  const errors: string[] = [];
  const beadIds = new Set<string>();
  for (const b of c.beads) {
    if (beadIds.has(b.id)) errors.push(`id manik ganda: ${b.id}`);
    beadIds.add(b.id);
    if (!(b.widthMm > 0)) errors.push(`lebar manik tidak valid: ${b.id}`);
    if (b.category === 'huruf' && !/^[A-Z]$/.test(b.letter ?? '')) errors.push(`huruf tidak valid: ${b.id}`);
    if (b.category !== 'manik' && b.layer !== 'hiasan') errors.push(`layer tidak sesuai kategori: ${b.id}`);
  }
  const cordIds = new Set<string>();
  for (const k of c.cords) {
    if (cordIds.has(k.id)) errors.push(`id tali ganda: ${k.id}`);
    cordIds.add(k.id);
  }
  for (const col of c.collections) {
    if (!cordIds.has(col.strand.cordId)) errors.push(`koleksi ${col.slug} memakai tali tidak dikenal: ${col.strand.cordId}`);
    for (const it of col.strand.items) {
      if (!beadIds.has(it.beadId)) errors.push(`koleksi ${col.slug} memakai manik tidak dikenal: ${it.beadId}`);
    }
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
