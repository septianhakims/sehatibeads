import { describe, expect, test } from 'vitest';
import { findBead } from '@/catalog';
import { sampleCatalog as c } from '@/catalog/sample';
import type { Strand } from '@/catalog';
import { catenaryA, coupleOffsets, drapeFront, frontCenterMm, sagOf } from './drape';

const CHORD = 83; // mm, kira-kira jarak dua ujung takik kartu biasa 9 cm
const design = (slug: string) => c.collections.find(d => d.slug === slug)!.strand;
const plain = (n: number): Strand => ({
  cordId: 'senar', wristCm: 16,
  items: Array.from({ length: n }, (_, i) => ({ uid: `p${i}`, beadId: i % 2 ? 'mutiara' : 'pink' })),
});

describe('catenary', () => {
  test('panjang busur sesuai dan lendut tumbuh bila gelang lebih panjang', () => {
    for (const L of [84, 90, 100]) {
      const a = catenaryA(CHORD, L);
      expect(2 * a * Math.sinh(CHORD / (2 * a))).toBeCloseTo(L, 6);
    }
    expect(sagOf(CHORD, catenaryA(CHORD, 90))).toBeGreaterThan(sagOf(CHORD, catenaryA(CHORD, 85)));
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
  test('gelang 17 cm: separuhnya melengkung sedikit, simetris, ujung di takik', () => {
    const d = drapeFront(design('peony'), c, CHORD, 2);
    expect(d.sagMm).toBeGreaterThan(2);
    expect(d.sagMm).toBeLessThan(15);
    const xs = d.beads.map(b => b.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(xs[0]).toBeGreaterThan(0);
    expect(xs[0]).toBeLessThan(4);
    expect(xs.at(-1)!).toBeGreaterThan(CHORD - 4);
    expect(xs.at(-1)!).toBeLessThan(CHORD);
    const ys = d.beads.map(b => b.y);
    expect(Math.max(...ys)).toBeLessThanOrEqual(d.sagMm + 1e-9);
    expect(ys[0]).toBeCloseTo(ys.at(-1)!, 0);
    // separuh panjang gelang ada di depan
    const len = d.beads.reduce((s, b) => s + b.size, 0);
    expect(Math.abs(len - 85)).toBeLessThanOrEqual(8);
  });

  test('hati peony tepat di tengah depan, paling bawah', () => {
    const d = drapeFront(design('peony'), c, CHORD, 2);
    const hati = d.beads.find(b => b.beadId === 'hati')!;
    expect(hati.x).toBeCloseTo(CHORD / 2, 0);
    expect(hati.y).toBeCloseTo(d.sagMm, 0);
    expect(Math.abs(hati.rotationDeg)).toBeLessThanOrEqual(4.01); // kemiringan ~0 + goyang kecil
  });

  test('nama terbaca kiri ke kanan di tengah depan', () => {
    const d = drapeFront(design('nara'), c, CHORD, 2);
    const word = d.beads.filter(b => findBead(c, b.beadId).letter).map(b => findBead(c, b.beadId).letter).join('');
    expect(word).toBe('NARA');
    expect(d.beads.some(b => b.beadId === 'hati')).toBe(false);
  });

  test('miring mengikuti lengkung: turun di kiri, naik di kanan', () => {
    // ujung miring ~15°, lebih besar dari goyang acak ±4°
    const d = drapeFront(plain(56), c, CHORD, 2);
    expect(d.beads[0].rotationDeg).toBeGreaterThan(0);
    expect(d.beads.at(-1)!.rotationDeg).toBeLessThan(0);
  });

  test('gelang lebih pendek dari jarak takik: tertarik, lendut minimal, manik merenggang sampai ujung', () => {
    const d = drapeFront(plain(50), c, CHORD, 2); // 150 mm, separuh 75 < 83
    expect(d.sagMm).toBeCloseTo(2, 6);
    expect(d.beads.at(-1)!.x - d.beads[0].x).toBeGreaterThan(75 - 3);
    expect(d.beads.at(-1)!.x).toBeLessThan(CHORD);
  });

  test('gelang lebih panjang melendut lebih dalam', () => {
    expect(drapeFront(plain(64), c, CHORD, 2).sagMm).toBeGreaterThan(drapeFront(plain(58), c, CHORD, 2).sagMm);
  });

  test('gelang kosong: tidak ada manik', () => {
    expect(drapeFront({ cordId: 'senar', wristCm: 16, items: [] }, c, CHORD, 2)).toEqual({ beads: [], sagMm: 0 });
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
