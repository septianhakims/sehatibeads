import { findBead, makeUid } from '@/catalog';
import type { Catalog, Strand, StrandItem } from '@/catalog';
import { targetLengthMm } from './length';
import { resizeBase } from './resize';

export type PatternId = 'seling' | 'blok' | 'gradasi' | 'acak' | 'tengah';

export const PATTERNS: { id: PatternId; label: string; hint: string }[] = [
  { id: 'seling', label: 'Selang-seling', hint: 'A B A B …' },
  { id: 'blok', label: 'Blok', hint: 'AAAA BBBB …' },
  { id: 'gradasi', label: 'Gradasi', hint: 'A → B → C pelan' },
  { id: 'acak', label: 'Acak', hint: 'campur random' },
  { id: 'tengah', label: 'Fokus tengah', hint: 'warna A, aksen B di tengah' },
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fillPattern(beadIds: string[], pattern: PatternId, count: number, seed = 1): string[] {
  const k = beadIds.length;
  if (count <= 0 || k < 1 || k > 4) return [];
  const rand = mulberry32(seed);
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    let id: string;
    switch (pattern) {
      case 'seling':
        id = beadIds[i % k];
        break;
      case 'blok':
        id = beadIds[Math.floor(i / 4) % k];
        break;
      case 'gradasi': {
        let t = (i / count) * 2;
        t = t > 1 ? 2 - t : t;
        id = beadIds[Math.min(k - 1, Math.floor(t * k))];
        break;
      }
      case 'acak':
        id = beadIds[Math.floor(rand() * k)];
        break;
      case 'tengah': {
        const d = Math.min(i, count - i);
        id = d < 5 ? beadIds[1 % k] : k > 2 && d < 9 ? beadIds[2] : beadIds[0];
        break;
      }
    }
    out.push(id);
  }
  return out;
}

// Ganti semua manik dasar dengan pola; hiasan tetap pada posisi relatifnya, lalu sesuaikan panjang.
export function buildBase(strand: Strand, beadIds: string[], pattern: PatternId, catalog: Catalog, seed?: number): Strand {
  const usable = beadIds.filter(id => findBead(catalog, id).available).slice(0, 4);
  if (usable.length === 0) return strand;

  const oldLen = strand.items.length;
  const hiasan = strand.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => findBead(catalog, item.beadId).layer === 'hiasan');
  const hiasanMm = hiasan.reduce((sum, h) => sum + findBead(catalog, h.item.beadId).widthMm, 0);
  const avgMm = usable.reduce((sum, id) => sum + findBead(catalog, id).widthMm, 0) / usable.length;
  const count = Math.max(0, Math.round((targetLengthMm(strand, catalog) - hiasanMm) / avgMm));
  const baseIds = fillPattern(usable, pattern, count, seed);

  const newLen = baseIds.length + hiasan.length;
  const slots = new Map<number, StrandItem>();
  let last = -1;
  hiasan.forEach(({ item, index }, n) => {
    const wanted = Math.round((index / oldLen) * newLen);
    // Jaga urutan dan keunikan posisi, sisakan ruang untuk hiasan berikutnya.
    const pos = Math.min(Math.max(wanted, last + 1), newLen - (hiasan.length - n));
    slots.set(pos, item);
    last = pos;
  });

  let b = 0;
  const items: StrandItem[] = [];
  for (let i = 0; i < newLen; i++) {
    const kept = slots.get(i);
    items.push(kept ? { ...kept } : { uid: makeUid(), beadId: baseIds[b++] });
  }
  return resizeBase({ ...strand, items }, catalog);
}
