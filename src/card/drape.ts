import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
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
// Tanpa hiasan, atau hiasan saling menyeimbangkan, depan = sambungan (0).
export function frontCenterMm(strand: Strand, catalog: Catalog): number {
  const w = widths(strand, catalog);
  const total = w.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  let cx = 0;
  let cy = 0;
  let weight = 0;
  let cum = 0;
  strand.items.forEach((it, i) => {
    if (findBead(catalog, it.beadId).layer === 'hiasan') {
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

// Parameter a kurva rantai (catenary) dengan panjang busur `length` di antara dua titik sejajar
// berjarak `chord`: 2a·sinh(chord/2a) = length. Hanya untuk length > chord.
export function catenaryA(chord: number, length: number): number {
  return solveDecreasing(a => 2 * a * Math.sinh(chord / (2 * a)) - length, chord);
}

// Lendut tengah kurva: a·(cosh(chord/2a) − 1), ditulis 2a·sinh²(chord/4a) supaya presisi saat a besar.
export function sagOf(chord: number, a: number): number {
  const s = Math.sinh(chord / (4 * a));
  return 2 * a * s * s;
}

// Sisi depan gelang yang dililitkan di kartu lewat dua takik samping: separuh panjang gelang,
// menggantung karena gravitasi. Lebih panjang dari jarak takik: melengkung (catenary);
// lebih pendek: tali elastis tertarik, tapi tetap diberi lendut minimal `minSagMm` agar wajar.
// `centerMm` memilih titik gelang yang ada di tengah bentangan (bawaan: frontCenterMm); untuk sisi
// belakang kartu pakai frontCenterMm + total/2 dan cerminkan x.
export function drapeFront(strand: Strand, catalog: Catalog, chordMm: number, minSagMm: number, centerMm?: number): Drape {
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

  let a = half > chordMm ? catenaryA(chordMm, half) : Infinity;
  let sag = Number.isFinite(a) ? sagOf(chordMm, a) : 0;
  let length = half;
  if (sag < minSagMm) {
    a = solveDecreasing(x => sagOf(chordMm, x) - minSagMm, chordMm);
    sag = minSagMm;
    length = 2 * a * Math.sinh(chordMm / (2 * a));
  }
  const stretch = length / half; // >1 bila tali elastis meregang

  const beads = front.map(({ i, s }) => {
    const item = strand.items[i];
    if (!Number.isFinite(a)) {
      const jitter = rotationFor(item.uid) / 2;
      return { uid: item.uid, beadId: item.beadId, x: s * (chordMm / half), y: 0, size: w[i], rotationDeg: jitter };
    }
    const x = chordMm / 2 + a * Math.asinh((s * stretch - length / 2) / a);
    const u = (x - chordMm / 2) / a;
    const p = chordMm / (2 * a);
    const y = 2 * a * Math.sinh((p + u) / 2) * Math.sinh((p - u) / 2);
    const slopeDeg = (Math.atan(-Math.sinh(u)) * 180) / Math.PI;
    return { uid: item.uid, beadId: item.beadId, x, y, size: w[i], rotationDeg: slopeDeg + rotationFor(item.uid) / 2 };
  });
  return { beads, sagMm: sag };
}

export interface NotchOffset { dx: number; dy: number; }

// Posisi tiap gelang di takik V, dalam mm terhadap ujung takik (dy ke bawah positif, dx = geser keluar tiap sisi).
// Satu gelang: tepat di ujung V. Couple: satu sedikit di atas dan satu sedikit di bawah ujung V, berjarak setengah
// manik dasar terbesar + 0,3 mm (charm boleh saling tumpang). Makin jauh dari ujung V, takik makin lebar (slope).
export function coupleOffsets(strands: Strand[], catalog: Catalog, slope: number): NotchOffset[] {
  if (strands.length < 2) return strands.map(() => ({ dx: 0, dy: 0 }));
  const maxBase = Math.max(0, ...strands.flatMap(s => s.items.map(it => findBead(catalog, it.beadId)).filter(b => b.layer === 'dasar').map(b => b.widthMm)));
  const spread = maxBase / 2 + 0.3;
  return strands.map((_, i) => ({ dx: spread * slope, dy: i === 0 ? -spread : spread }));
}
