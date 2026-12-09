import { describe, expect, test } from 'vitest';
import { findBead } from '@/catalog';
import { sampleCatalog as c } from '@/catalog/sample';
import type { Strand } from '@/catalog';
import { coupleOffsets, drapeCurve, drapeFront, frontCenterMm, sagOf } from './drape';

const CHORD = 83; // mm, kira-kira jarak dua ujung takik kartu biasa 9 cm
const SAG = 5.7; // mm, lendut tetap kartu biasa
const design = (slug: string) => c.collections.find(d => d.slug === slug)!.strand;
const plain = (n: number): Strand => ({
  cordId: 'senar', wristCm: 16,
  items: Array.from({ length: n }, (_, i) => ({ uid: `p${i}`, beadId: i % 2 ? 'mutiara' : 'pink' })),
});

describe('catenary', () => {
  test('lendut makin kecil bila parameter a makin besar', () => {
    expect(sagOf(CHORD, 100)).toBeGreaterThan(sagOf(CHORD, 200));
  });
});

describe('frontCenterMm', () => {
  test('tanpa hiasan: sambungan', () => {
    expect(frontCenterMm(plain(56), c)).toBe(0);
  });
  test('nama di sambungan menang atas hati di seberangnya', () => {
    const p = frontCenterMm(design('nara'), c);
    expect(Math.min(p, 170 - p)).toBeLessThan(0.01);
  });
  test('satu hati di tengah array: depan = posisi hati', () => {
    expect(frontCenterMm(design('peony'), c)).toBeCloseTo(81 + 4, 6); // 27 manik x 3 mm, lalu setengah hati
  });
});

describe('drapeFront', () => {
  test('gelang 17 cm: separuhnya melengkung sesuai lendut tetap, simetris, ujung di takik', () => {
    const d = drapeFront(design('peony'), c, CHORD, SAG);
    expect(d.sagMm).toBe(SAG);
    const xs = d.beads.map(b => b.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(xs[0]).toBeGreaterThan(0);
    expect(xs[0]).toBeLessThan(4);
    expect(xs.at(-1)!).toBeGreaterThan(CHORD - 4);
    expect(xs.at(-1)!).toBeLessThan(CHORD);
    const ys = d.beads.map(b => b.y);
    expect(Math.max(...ys)).toBeLessThanOrEqual(d.sagMm + 1e-9);
    expect(ys[0]).toBeCloseTo(ys.at(-1)!, 0);
  });

  test('hati peony tepat di tengah depan, paling bawah', () => {
    const d = drapeFront(design('peony'), c, CHORD, SAG);
    const hati = d.beads.find(b => b.beadId === 'hati')!;
    expect(hati.x).toBeCloseTo(CHORD / 2, 0);
    expect(hati.y).toBeCloseTo(d.sagMm, 0);
    expect(Math.abs(hati.rotationDeg)).toBeLessThanOrEqual(4.01); // kemiringan ~0 + goyang kecil
  });

  test('nama terbaca kiri ke kanan di tengah depan', () => {
    const d = drapeFront(design('nara'), c, CHORD, SAG);
    const word = d.beads.filter(b => findBead(c, b.beadId).letter).map(b => findBead(c, b.beadId).letter).join('');
    expect(word).toBe('NARA');
    expect(d.beads.some(b => b.beadId === 'hati')).toBe(false);
  });

  test('miring mengikuti lengkung: turun di kiri, naik di kanan', () => {
    // ujung miring ~15°, lebih besar dari goyang acak ±4°
    const d = drapeFront(plain(56), c, CHORD, SAG);
    expect(d.beads[0].rotationDeg).toBeGreaterThan(0);
    expect(d.beads.at(-1)!.rotationDeg).toBeLessThan(0);
  });

  // [Keputusan pemilik 2026-12-09] Semua ukuran tampil sama di kartu: tidak ada yang menggantung terlalu dalam
  // atau tertarik lurus. Lengkungnya tetap; manik diskalakan supaya separuh gelang pas mengisinya.
  test('semua ukuran: lengkung sama dalamnya dan manik bersambung dari takik ke takik', () => {
    const arcs: number[] = [];
    for (const n of [44, 56, 72]) { // 13,2 cm, 16,8 cm, 21,6 cm
      const d = drapeFront(plain(n), c, CHORD, SAG);
      const ys = d.beads.map(b => b.y);
      expect(Math.max(...ys)).toBeLessThanOrEqual(SAG + 1e-9);
      expect(Math.max(...ys)).toBeGreaterThan(SAG - 0.05);
      expect(d.beads[0].x).toBeLessThan(d.beads[0].size); // manik pertama di dekat takik kiri
      expect(CHORD - d.beads.at(-1)!.x).toBeLessThan(d.beads.at(-1)!.size);
      // tiap manik bersentuhan dengan tetangganya: jarak antar-pusat sepanjang lengkung = rata-rata ukurannya
      for (let k = 1; k < d.beads.length; k++) {
        const p = d.beads[k - 1], q = d.beads[k];
        expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeCloseTo((p.size + q.size) / 2, 0);
      }
      arcs.push(d.beads.reduce((t, b) => t + b.size, 0));
    }
    expect(arcs[0]).toBeCloseTo(arcs[2], 1); // panjang tampil sama untuk semua ukuran
  });

  test('gelang kosong: tidak ada manik', () => {
    expect(drapeFront({ cordId: 'senar', wristCm: 16, items: [] }, c, CHORD, SAG)).toEqual({ beads: [], sagMm: 0 });
  });
});

describe('coupleOffsets', () => {
  test('satu gelang: tepat di ujung takik', () => {
    expect(coupleOffsets([plain(20)], c, 0.4)).toEqual([{ dx: 0, dy: 0 }]);
  });

  test('couple: satu di atas, satu di bawah ujung V, berjarak setengah manik dasar terbesar + 0,3 mm; takik melebar sesuai kemiringan V', () => {
    const maxBase = Math.max(...[plain(20), design('peony')].flatMap(s => s.items.map(it => findBead(c, it.beadId)).filter(b => b.layer === 'dasar').map(b => b.widthMm)));
    const spread = maxBase / 2 + 0.3;
    const [a, b] = coupleOffsets([plain(20), design('peony')], c, 0.4);
    expect(a.dy).toBeCloseTo(-spread, 9);
    expect(b.dy).toBeCloseTo(spread, 9);
    expect(a.dx).toBeCloseTo(spread * 0.4, 9);
    expect(b.dx).toBeCloseTo(spread * 0.4, 9);
  });
});

test('drapeCurve: tali dari takik ke takik, titik terendah = lendut di tengah', () => {
  const pts = drapeCurve(80, 5.7);
  expect(pts[0].x).toBeCloseTo(0, 6);
  expect(pts[0].y).toBeCloseTo(0, 6);
  expect(pts.at(-1)!.x).toBeCloseTo(80, 6);
  expect(pts.at(-1)!.y).toBeCloseTo(0, 6);
  expect(Math.max(...pts.map(p => p.y))).toBeCloseTo(5.7, 2);
  expect(drapeCurve(80, 0)).toEqual([{ x: 0, y: 0 }, { x: 80, y: 0 }]);
});
