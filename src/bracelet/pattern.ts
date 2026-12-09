import { findBead, isTali, makeUid, taliBead } from '@/catalog';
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

// Model gelang = di mana manik dan di mana tali kosong. [Keputusan pemilik 2026-12-09]
export type ModelId = 'penuh' | 'blok' | 'titik' | 'jarak';

export const MODELS: { id: ModelId; label: string; hint: string }[] = [
  { id: 'penuh', label: 'Penuh manik', hint: 'manik dari ujung ke ujung' },
  { id: 'blok', label: 'Satu blok', hint: 'manik ngumpul di depan' },
  { id: 'titik', label: 'Tiga titik', hint: '3 kelompok kecil' },
  { id: 'jarak', label: 'Berjarak', hint: 'manik, tali, manik' },
];

const TITIK_HALF = 2; // setengah lebar satu kelompok "Tiga titik", dalam slot (4 manik)

// Jarak melingkar antara posisi p dan q pada gelang berisi `count` slot.
function ringDistance(p: number, q: number, count: number): number {
  const d = Math.abs(p - q) % count;
  return Math.min(d, count - d);
}

// true = slot berisi manik, false = tali kosong. Slot 0 dan slot terakhir mengapit sambungan,
// jadi blok dan titik pertama berpusat di sambungan (depan kartu, bawah cincin editor).
export function modelMask(model: ModelId, count: number): boolean[] {
  const mid = (i: number) => i + 0.5;
  switch (model) {
    case 'penuh':
      return Array(count).fill(true);
    case 'blok': {
      const half = Math.max(1, Math.round(count / 3)) / 2;
      return Array.from({ length: count }, (_, i) => ringDistance(mid(i), 0, count) < half);
    }
    case 'titik': {
      const centers = [0, count / 3, (2 * count) / 3];
      return Array.from({ length: count }, (_, i) => centers.some(c => ringDistance(mid(i), c, count) < TITIK_HALF));
    }
    case 'jarak': {
      const beads = Math.max(1, Math.round(count / 3));
      const at = new Set(Array.from({ length: beads }, (_, j) => Math.round((j * count) / beads)));
      return Array.from({ length: count }, (_, i) => at.has(i));
    }
  }
}

// Tebak model gelang dari susunannya: banyaknya kumpulan manik (melingkar) di antara tali kosong.
// Tahan terhadap ganti ukuran, karena yang ditambah atau dikurangi cuma tali.
export function guessModel(strand: Strand, catalog: Catalog): ModelId {
  const seq = strand.items.map(it => findBead(catalog, it.beadId)).filter(b => b.layer === 'dasar').map(b => !isTali(b));
  if (seq.every(Boolean) || !seq.some(Boolean)) return 'penuh';
  const runs = seq.filter((bead, i) => bead && !seq[(i - 1 + seq.length) % seq.length]).length;
  return runs <= 2 ? 'blok' : runs === 3 ? 'titik' : 'jarak';
}

// Warna manik dasar yang dipakai gelang, urut kemunculan pertama, maksimal 4 (tanpa tali kosong).
export function baseColors(strand: Strand, catalog: Catalog): string[] {
  const ids: string[] = [];
  for (const it of strand.items) {
    const b = findBead(catalog, it.beadId);
    if (b.layer === 'dasar' && !isTali(b) && !ids.includes(b.id)) ids.push(b.id);
  }
  return ids.slice(0, 4);
}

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
// `model` menentukan slot mana yang manik dan mana yang tali kosong; pola warna hanya mengisi slot manik.
// Katalog tanpa tali kosong: semua model jadi penuh.
export function buildBase(
  strand: Strand, beadIds: string[], pattern: PatternId, catalog: Catalog, seed?: number, model: ModelId = 'penuh',
): Strand {
  const usable = beadIds.filter(id => findBead(catalog, id).available).slice(0, 4);
  if (usable.length === 0) return strand;

  const oldLen = strand.items.length;
  const hiasan = strand.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => findBead(catalog, item.beadId).layer === 'hiasan');
  const hiasanMm = hiasan.reduce((sum, h) => sum + findBead(catalog, h.item.beadId).widthMm, 0);
  const avgMm = usable.reduce((sum, id) => sum + findBead(catalog, id).widthMm, 0) / usable.length;
  const count = Math.max(0, Math.round((targetLengthMm(strand, catalog) - hiasanMm) / avgMm));
  const tali = model === 'penuh' ? undefined : taliBead(catalog);
  const mask = modelMask(tali ? model : 'penuh', count);
  const colored = fillPattern(usable, pattern, mask.filter(Boolean).length, seed);
  let c = 0;
  const baseIds = mask.map(isBead => (isBead || !tali ? colored[c++] : tali.id));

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
