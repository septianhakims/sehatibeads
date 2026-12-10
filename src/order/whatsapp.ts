import { findBead, formatCm, isTali } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { MODELS, guessModel } from '@/bracelet/pattern';
import type { BuilderState } from '@/builder/reducer';
import { ADMIN_WHATSAPP } from './config';
import { HARGA } from './harga';
import type { Harga } from './harga';
import { orderQuote, rupiah } from './price';

export function whatsappLink(text: string): string {
  return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

function sourceLabel(source: BuilderState['source'], catalog: Catalog): string {
  switch (source?.kind) {
    case 'koleksi': {
      const name = catalog.collections.find(c => c.slug === source.slug)?.name;
      return name ? `Koleksi "${name}"` : 'Koleksi';
    }
    case 'inspirasi': {
      const name = catalog.inspirations.find(i => i.slug === source.slug)?.name;
      return name ? `Dari inspirasi "${name}"` : 'Dari inspirasi';
    }
    case 'bantu':
      return 'Desain dari "Bantu aku pilih"';
    default:
      return 'Rakit sendiri';
  }
}

// Hiasan berurutan: huruf yang bersebelahan dibaca sebagai satu kata (juga yang melintasi sambungan),
// hiasan lain disebut namanya; yang sama digabung "×n".
export function hiasanSummary(strand: Strand, catalog: Catalog): string[] {
  const beads = strand.items.map(it => findBead(catalog, it.beadId));
  const n = beads.length;
  const startAt = Math.max(0, beads.findIndex(b => !b.letter));
  const words: string[] = [];
  let word = '';
  for (let k = 0; k < n; k++) {
    const b = beads[(startAt + k) % n];
    if (b.letter) { word += b.letter; continue; }
    if (word) { words.push(`"${word}"`); word = ''; }
    if (b.layer === 'hiasan') words.push(b.name);
  }
  if (word) words.push(`"${word}"`);
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  return [...counts].map(([w, c]) => (c > 1 ? `${w} ×${c}` : w));
}

// "Tali senar elastis · 16 cm", ditambah nama model kalau gelangnya punya tali kosong.
export function strandLine(strand: Strand, catalog: Catalog): string {
  const cord = catalog.cords.find(c => c.id === strand.cordId)?.name ?? strand.cordId;
  const model = guessModel(strand, catalog);
  const parts = [cord, `${formatCm(strand.wristCm)} cm`];
  if (model !== 'penuh') parts.push(MODELS.find(m => m.id === model)?.label ?? model);
  return parts.join(' · ');
}

// Teks otomatis untuk chat admin: konfirmasi desain di WhatsApp, checkout di Shopee. [Keputusan pemilik 2026-12-10]
// Total harga dan kode desain dipakai admin untuk mencocokkan pesanan Shopee dengan desainnya.
export function orderMessage(
  order: Pick<BuilderState, 'mode' | 'strands' | 'card' | 'source'>, catalog: Catalog, designUrl: string,
  extra: { kodeDesain?: string; harga?: Harga } = {},
): string {
  const couple = order.strands.length > 1;
  const lines = [`Halo Sehati Beads! Aku mau pesan ${couple ? 'gelang couple' : 'gelang'} ini:`, sourceLabel(order.source, catalog)];
  order.strands.forEach((s, i) => {
    lines.push(couple ? `Gelang ${i + 1}: ${strandLine(s, catalog)}` : strandLine(s, catalog));
    const hiasan = hiasanSummary(s, catalog);
    if (hiasan.length > 0) lines.push(`Hiasan: ${hiasan.join(', ')}`);
  });
  lines.push(order.card.kind === 'foto' ? 'Kartu foto (fotonya aku kirim di chat ini)' : 'Kartu biasa');
  const quote = orderQuote(order, catalog, extra.harga ?? HARGA);
  lines.push(quote ? `Total: ${rupiah(quote.total)}` : 'Harga: dikonfirmasi admin');
  if (extra.kodeDesain) lines.push(`Kode desain: ${extra.kodeDesain}`);
  lines.push(`Lihat desain: ${designUrl}`);
  return lines.join('\n');
}

// Jumlah manik sungguhan (tanpa tali kosong).
export function beadCount(strand: Strand, catalog: Catalog): number {
  return strand.items.filter(it => !isTali(findBead(catalog, it.beadId))).length;
}
