import { findBead, makeUid } from '@/catalog';
import type { Catalog, Strand, StrandItem } from '@/catalog';
import { lengthStatus } from './length';
import { resizeBase } from './resize';

export type EditResult =
  | { ok: true; strand: Strand }
  | { ok: false; reason: 'terlalu-panjang' | 'habis' | 'huruf-tidak-ada'; missing?: string[] };

export const ERROR_TEXT: Record<'terlalu-panjang' | 'habis' | 'huruf-tidak-ada', string> = {
  'terlalu-panjang': 'Gelangnya sudah penuh. Hapus satu hiasan dulu ya.',
  habis: 'Yah, manik ini lagi habis.',
  'huruf-tidak-ada': 'Huruf ini belum tersedia: ',
};

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

// Sisipkan item lalu sesuaikan manik dasar; tolak bila hasilnya masih terlalu panjang.
function insertItems(strand: Strand, newItems: StrandItem[], atIndex: number, catalog: Catalog): EditResult {
  const at = clamp(Math.trunc(atIndex) || 0, 0, strand.items.length);
  const items = [...strand.items.slice(0, at), ...newItems, ...strand.items.slice(at)];
  const resized = resizeBase({ ...strand, items }, catalog);
  if (lengthStatus(resized, catalog).state === 'lebih') return { ok: false, reason: 'terlalu-panjang' };
  return { ok: true, strand: resized };
}

export function placeHiasan(strand: Strand, beadId: string, atIndex: number, catalog: Catalog): EditResult {
  const bead = findBead(catalog, beadId);
  if (!bead.available) return { ok: false, reason: 'habis' };
  if (bead.layer !== 'hiasan') throw new Error(`bukan hiasan: ${beadId}`);
  return insertItems(strand, [{ uid: makeUid(), beadId }], atIndex, catalog);
}

// Kembalikan manik huruf untuk teks, atau hasil gagal.
function lettersFor(text: string, catalog: Catalog): { ok: true; ids: string[] } | { ok: false; result: EditResult } {
  const chars = Array.from(text.toUpperCase().replace(/\s+/g, ''));
  const ids: string[] = [];
  const missing: string[] = [];
  let unavailable = false;
  for (const ch of chars) {
    const bead = catalog.beads.find(b => b.layer === 'hiasan' && b.letter === ch);
    if (!bead) {
      if (!missing.includes(ch)) missing.push(ch);
    } else {
      if (!bead.available) unavailable = true;
      ids.push(bead.id);
    }
  }
  if (missing.length > 0) return { ok: false, result: { ok: false, reason: 'huruf-tidak-ada', missing } };
  if (unavailable) return { ok: false, result: { ok: false, reason: 'habis' } };
  return { ok: true, ids };
}

export function insertWord(strand: Strand, text: string, atIndex: number, catalog: Catalog): EditResult {
  const letters = lettersFor(text, catalog);
  if (!letters.ok) return letters.result;
  if (letters.ids.length === 0) return { ok: true, strand };
  const groupId = makeUid();
  const newItems = letters.ids.map(beadId => ({ uid: makeUid(), beadId, groupId }));
  return insertItems(strand, newItems, atIndex, catalog);
}

// Kata terpusat di indeks 0: ceil(n/2) huruf pertama pindah ke akhir array.
// Kalau sudah ada kata di sambungan (grup memuat item pertama dan terakhir), kata itu diganti.
export function insertWordCentered(strand: Strand, text: string, catalog: Catalog): EditResult {
  const seam = seamGroup(strand);
  const gone = new Set(seam?.map(i => i.uid));
  const base = seam ? { ...strand, items: strand.items.filter(i => !gone.has(i.uid)) } : strand;
  const r = insertWord(base, text, 0, catalog);
  if (!r.ok) return r;
  if (r.strand === base) return { ok: true, strand }; // teks kosong: tidak ada yang berubah
  const first = r.strand.items[0];
  if (!first || !first.groupId) return r;
  const n = r.strand.items.filter(i => i.groupId === first.groupId).length;
  const k = Math.ceil(n / 2);
  const items = [...r.strand.items.slice(k), ...r.strand.items.slice(0, k)];
  return { ok: true, strand: { ...r.strand, items } };
}

// Cek kata sebelum dipakai, dengan aturan yang sama seperti insertWordCentered:
// semua huruf ada dan tersedia, dan kata muat di gelang ini.
export function checkWord(text: string, strand: Strand, catalog: Catalog): { ok: true } | Extract<EditResult, { ok: false }> {
  const r = insertWordCentered(strand, text, catalog);
  return r.ok ? { ok: true } : r;
}

// Item grup dalam urutan baca. Grup yang melintasi sambungan (tidak bersambung di array tapi
// bersambung secara melingkar) diputar agar mulai dari huruf pertamanya, yaitu item tepat
// setelah celah pada indeks grup.
function orderedGroup(strand: Strand, groupId: string): StrandItem[] {
  const idx: number[] = [];
  strand.items.forEach((it, i) => { if (it.groupId === groupId) idx.push(i); });
  const breaks = idx.flatMap((v, k) => (k > 0 && v !== idx[k - 1] + 1 ? [k] : []));
  const wraps = breaks.length === 1 && idx[0] === 0 && idx[idx.length - 1] === strand.items.length - 1;
  const order = wraps ? [...idx.slice(breaks[0]), ...idx.slice(0, breaks[0])] : idx;
  return order.map(i => strand.items[i]);
}

// Item beserta seluruh grupnya (kalau punya groupId), dalam urutan baca.
function groupOf(strand: Strand, uid: string): StrandItem[] | null {
  const target = strand.items.find(i => i.uid === uid);
  if (!target) return null;
  return target.groupId ? orderedGroup(strand, target.groupId) : [target];
}

// Kata yang melintasi sambungan (memuat item pertama dan terakhir array), dalam urutan baca.
export function seamGroup(strand: Strand): StrandItem[] | null {
  const first = strand.items[0];
  const last = strand.items[strand.items.length - 1];
  if (!first?.groupId || first.groupId !== last.groupId) return null;
  return orderedGroup(strand, first.groupId);
}

// toIndex = indeks tujuan pada array setelah grup dicabut.
export function moveItem(strand: Strand, uid: string, toIndex: number, catalog: Catalog): Strand {
  void catalog;
  const group = groupOf(strand, uid);
  if (!group) return strand;
  const moved = new Set(group.map(i => i.uid));
  const rest = strand.items.filter(i => !moved.has(i.uid));
  const at = clamp(Math.trunc(toIndex) || 0, 0, rest.length);
  return { ...strand, items: [...rest.slice(0, at), ...group, ...rest.slice(at)] };
}

export function removeItem(strand: Strand, uid: string, catalog: Catalog): Strand {
  const group = groupOf(strand, uid);
  if (!group) return strand;
  const gone = new Set(group.map(i => i.uid));
  return resizeBase({ ...strand, items: strand.items.filter(i => !gone.has(i.uid)) }, catalog);
}
