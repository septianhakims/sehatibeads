import { findBead } from '@/catalog';
import type { Catalog, CollectionDesign, Strand } from '@/catalog';
import { MODELS, guessModel } from '@/bracelet/pattern';
import type { BuilderState } from '@/builder/reducer';
import { HARGA } from './harga';
import type { Harga } from './harga';

export interface PriceLine { label: string; amount: number }
export interface Quote { lines: PriceLine[]; total: number }

const angka = new Intl.NumberFormat('id-ID');
export const rupiah = (n: number) => `Rp${angka.format(n)}`;

/** Harga untuk ditampilkan; tanpa angka, admin yang menyebutkan harganya. */
export const priceText = (n: number | null) => (n === null ? 'harga dikonfirmasi admin' : rupiah(n));

const sum = (lines: PriceLine[]) => lines.reduce((t, l) => t + l.amount, 0);

// Harga satu gelang: paket modelnya, ditambah hiasan. null kalau harga modelnya belum diisi.
export function strandQuote(strand: Strand, catalog: Catalog, harga: Harga = HARGA): Quote | null {
  const model = guessModel(strand, catalog);
  const base = harga.model[model];
  if (base === null) return null;
  const lines: PriceLine[] = [{ label: MODELS.find(m => m.id === model)?.label ?? model, amount: base }];
  const hiasan = strand.items.map(it => findBead(catalog, it.beadId)).filter(b => b.layer === 'hiasan');
  if (hiasan.length > 0) {
    lines.push({ label: `${hiasan.length} hiasan`, amount: hiasan.reduce((t, b) => t + (b.priceIdr ?? harga.hiasan), 0) });
  }
  return { lines, total: sum(lines) };
}

// Harga koleksi untuk kartu produk: harga koleksinya, atau dihitung dari desainnya (couple: dua gelang).
export function collectionPrice(design: CollectionDesign, catalog: Catalog, harga: Harga = HARGA): number | null {
  if (design.priceIdr !== null) return design.priceIdr;
  const quotes = [design.strand, ...(design.partner ? [design.partner] : [])].map(s => strandQuote(s, catalog, harga));
  return quotes.every(q => q !== null) ? quotes.reduce((t, q) => t + q!.total, 0) : null;
}

// Rincian harga pesanan (satu gelang atau couple) plus kartu foto. null kalau ada harga yang belum diisi.
export function orderQuote(
  order: Pick<BuilderState, 'strands' | 'card' | 'source'>, catalog: Catalog, harga: Harga = HARGA,
): Quote | null {
  const lines: PriceLine[] = [];
  const source = order.source;
  const collection = source?.kind === 'koleksi' ? catalog.collections.find(c => c.slug === source.slug) : undefined;
  if (collection && collection.priceIdr !== null) {
    lines.push({ label: `Koleksi ${collection.name}`, amount: collection.priceIdr });
  } else {
    const couple = order.strands.length > 1;
    for (const [i, s] of order.strands.entries()) {
      const q = strandQuote(s, catalog, harga);
      if (!q) return null;
      lines.push(...q.lines.map(l => (couple ? { ...l, label: `Gelang ${i + 1} · ${l.label}` } : l)));
    }
  }
  if (order.card.kind === 'foto' && harga.kartuFoto > 0) lines.push({ label: 'Kartu foto', amount: harga.kartuFoto });
  return { lines, total: sum(lines) };
}
