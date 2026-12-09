import { findBead, isTali } from '@/catalog';
import type { Bead, Catalog, Strand } from '@/catalog';
import { rotationFor } from '@/bracelet/layout';

// Satu manik pada sisi depan kartu. Satuan mm: x dari ujung takik kiri ke kanan,
// y ke bawah dari garis antar-takik. size = diameter tampil (lebar manik).
export interface DrapedBead { uid: string; beadId: string; x: number; y: number; size: number; rotationDeg: number; }
export interface Drape { beads: DrapedBead[]; sagMm: number; }

const TAU = 2 * Math.PI;

function widths(strand: Strand, catalog: Catalog): number[] {
  return strand.items.map(it => findBead(catalog, it.beadId).widthMm);
}

// Posisi (mm dari awal array, di sepanjang gelang) yang menghadap depan kartu: rata-rata melingkar
// posisi hiasan (huruf dan charm), dibobot lebarnya. Nama di sambungan menghasilkan 0.
// Gelang bertali tanpa hiasan: rata-rata posisi manik dasarnya, supaya kumpulan manik (bukan tali kosong) di depan.
// Tanpa hiasan, atau semuanya saling menyeimbangkan, depan = sambungan (0).
export function frontCenterMm(strand: Strand, catalog: Catalog): number {
  const beads = strand.items.map(it => findBead(catalog, it.beadId));
  const hasHiasan = beads.some(b => b.layer === 'hiasan');
  const hasTali = beads.some(isTali);
  if (!hasHiasan && !hasTali) return 0;
  const counts = (b: Bead) => (hasHiasan ? b.layer === 'hiasan' : !isTali(b));
  const w = widths(strand, catalog);
  const total = w.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  let cx = 0;
  let cy = 0;
  let weight = 0;
  let cum = 0;
  strand.items.forEach((_, i) => {
    if (counts(beads[i])) {
      const a = (TAU * (cum + w[i] / 2)) / total;
      cx += w[i] * Math.cos(a);
      cy += w[i] * Math.sin(a);
      weight += w[i];
    }
    cum += w[i];
  });
  if (weight === 0 || Math.hypot(cx, cy) < 1e-6 * weight) return 0;
  const a = Math.atan2(cy, cx);
  return (((a / TAU) * total) % total + total) % total;
}

// Bisection di skala log untuk fungsi turun f(a); kembalikan a dengan f(a) = 0.
function solveDecreasing(f: (a: number) => number, scale: number): number {
  let lo = scale * 1e-4;
  let hi = scale * 1e6;
  for (let k = 0; k < 200; k++) {
    const mid = Math.sqrt(lo * hi);
    if (f(mid) > 0) lo = mid; else hi = mid;
  }
  return Math.sqrt(lo * hi);
}

// Lendut tengah kurva: a·(cosh(chord/2a) − 1), ditulis 2a·sinh²(chord/4a) supaya presisi saat a besar.
export function sagOf(chord: number, a: number): number {
  const s = Math.sinh(chord / (4 * a));
  return 2 * a * s * s;
}

// Sisi depan gelang yang dililitkan di kartu lewat dua takik samping: separuh panjang gelang,
// menggantung berbentuk kurva rantai (catenary) dengan lendut tetap `sagMm`.
// [Keputusan pemilik 2026-12-09] Semua ukuran tampil sama: lengkungnya tidak ikut panjang gelang
// (tidak ada yang menggantung terlalu dalam atau tertarik lurus). Separuh gelang selalu mengisi
// lengkung itu dari takik ke takik; posisi dan ukuran tampil manik diskalakan seperlunya.
// `centerMm` memilih titik gelang yang ada di tengah bentangan (bawaan: frontCenterMm); untuk sisi
// belakang kartu pakai frontCenterMm + total/2 dan cerminkan x.
export function drapeFront(strand: Strand, catalog: Catalog, chordMm: number, sagMm: number, centerMm?: number): Drape {
  const w = widths(strand, catalog);
  const total = w.reduce((a, b) => a + b, 0);
  if (total <= 0 || chordMm <= 0) return { beads: [], sagMm: 0 };
  const half = total / 2;
  const start = (centerMm ?? frontCenterMm(strand, catalog)) - half / 2;

  // Manik yang titik tengahnya ada di jendela depan, urut kiri ke kanan (indeks naik, melingkar).
  const front: { i: number; s: number }[] = [];
  let cum = 0;
  strand.items.forEach((_, i) => {
    const s = (((cum + w[i] / 2 - start) % total) + total) % total;
    if (s < half) front.push({ i, s }); // setengah terbuka: manik tepat di takik dihitung sekali
    cum += w[i];
  });
  front.sort((p, q) => p.s - q.s);

  if (sagMm <= 0) {
    // Tanpa lendut: lurus di garis takik.
    const k = chordMm / half;
    const beads = front.map(({ i, s }) => {
      const item = strand.items[i];
      return { uid: item.uid, beadId: item.beadId, x: s * k, y: 0, size: w[i] * k, rotationDeg: rotationFor(item.uid) / 2 };
    });
    return { beads, sagMm: 0 };
  }

  const a = solveDecreasing(x => sagOf(chordMm, x) - sagMm, chordMm);
  const length = 2 * a * Math.sinh(chordMm / (2 * a)); // panjang lengkung tetap
  const scale = length / half; // <1: gelang panjang, manik tampil sedikit lebih kecil; >1: sebaliknya

  const beads = front.map(({ i, s }) => {
    const item = strand.items[i];
    const x = chordMm / 2 + a * Math.asinh((s * scale - length / 2) / a);
    const u = (x - chordMm / 2) / a;
    const p = chordMm / (2 * a);
    const y = 2 * a * Math.sinh((p + u) / 2) * Math.sinh((p - u) / 2);
    const slopeDeg = (Math.atan(-Math.sinh(u)) * 180) / Math.PI;
    return { uid: item.uid, beadId: item.beadId, x, y, size: w[i] * scale, rotationDeg: slopeDeg + rotationFor(item.uid) / 2 };
  });
  return { beads, sagMm };
}

// Titik-titik tali dari takik kiri (0, 0) ke takik kanan (chord, 0) dengan lendut tengah `sagMm`,
// dalam koordinat yang sama dengan drapeFront. Dipakai untuk menggambar tali kosong.
export function drapeCurve(chordMm: number, sagMm: number, steps = 32): { x: number; y: number }[] {
  if (sagMm <= 0 || chordMm <= 0) return [{ x: 0, y: 0 }, { x: chordMm, y: 0 }];
  const a = solveDecreasing(x => sagOf(chordMm, x) - sagMm, chordMm);
  return Array.from({ length: steps + 1 }, (_, k) => {
    const x = (chordMm * k) / steps;
    const u = (x - chordMm / 2) / a;
    const p = chordMm / (2 * a);
    return { x, y: 2 * a * Math.sinh((p + u) / 2) * Math.sinh((p - u) / 2) };
  });
}

export interface NotchOffset { dx: number; dy: number; }

// Posisi tiap gelang di takik V, dalam mm terhadap ujung takik (dy ke bawah positif, dx = geser keluar tiap sisi).
// Satu gelang: tepat di ujung V. Couple: satu sedikit di atas dan satu sedikit di bawah ujung V, berjarak setengah
// manik dasar terbesar + 0,3 mm (charm boleh saling tumpang). Makin jauh dari ujung V, takik makin lebar (slope).
export function coupleOffsets(strands: Strand[], catalog: Catalog, slope: number): NotchOffset[] {
  if (strands.length < 2) return strands.map(() => ({ dx: 0, dy: 0 }));
  const maxBase = Math.max(0, ...strands.flatMap(s => s.items.map(it => findBead(catalog, it.beadId)).filter(b => b.layer === 'dasar' && !isTali(b)).map(b => b.widthMm)));
  const spread = maxBase / 2 + 0.3;
  return strands.map((_, i) => ({ dx: spread * slope, dy: i === 0 ? -spread : spread }));
}
