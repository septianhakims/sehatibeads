import type { Catalog } from './types';

const EPS = 1e-6;

// Teks ukuran pergelangan dalam cm; menerima koma atau titik desimal. null bila bukan angka.
export function parseWristCm(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

// Bulatkan ke kelipatan step dari min; null bila di luar rentang katalog.
export function snapWristCm(cm: number, catalog: Catalog): number | null {
  const { min, max, step } = catalog.wristRangeCm;
  if (!Number.isFinite(cm) || cm < min - EPS || cm > max + EPS) return null;
  const snapped = min + Math.round((cm - min) / step) * step;
  return Math.round(Math.min(max, snapped) * 1000) / 1000;
}

// Ukuran sah: di dalam rentang dan tepat di kelipatan step.
export function isValidWristCm(cm: number, catalog: Catalog): boolean {
  const snapped = snapWristCm(cm, catalog);
  return snapped !== null && Math.abs(snapped - cm) < EPS;
}

// Angka cm dengan koma desimal, misalnya 15,5.
export function formatCm(cm: number): string {
  return String(cm).replace('.', ',');
}

// Galat rentang, dari nilai katalog: "Ukuran 12–22 cm".
export function wristRangeText(catalog: Catalog): string {
  const { min, max } = catalog.wristRangeCm;
  return `Ukuran ${formatCm(min)}–${formatCm(max)} cm`;
}
