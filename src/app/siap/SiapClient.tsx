'use client';

import Link from 'next/link';
import Shell from '@/components/Shell';
import CardPreview from '@/components/CardPreview';
import { getCatalog } from '@/catalog';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';
import { encodeDesign } from '@/order/share';
import { useShortLink } from '@/order/useShortLink';
import { beadCount, orderMessage, strandLine, whatsappLink } from '@/order/whatsapp';

// Pesan langsung lewat WhatsApp, tanpa keranjang dulu. [Keputusan pemilik 2026-12-09]
// Desain ikut sebagai link di dalam pesan, jadi admin bisa melihat urutan maniknya: link pendek /d/<id>
// begitu tersimpan. Selama menunggu (paling lama 4 detik) tombol terkunci, supaya tap cepat tidak memakai
// link panjang /desain#… (desain utuh di link). Link panjang hanya dipakai kalau penyimpanan gagal.
export default function SiapClient() {
  const ready = useRequireStrands();
  const mode = useBuilder(s => s.mode);
  const strands = useBuilder(s => s.strands);
  const card = useBuilder(s => s.card);
  const source = useBuilder(s => s.source);
  const catalog = getCatalog();
  const kode = ready ? encodeDesign({ strands, card: card.kind }) : null;
  const short = useShortLink(kode);
  if (!ready) return null;
  const designUrl = short.url ?? `${window.location.origin}/desain#${kode}`;
  const wa = whatsappLink(orderMessage({ mode, strands, card, source }, catalog, designUrl));

  return (
    <Shell>
      <div className="flex flex-col gap-5">
        <h1 className="font-serif text-3xl font-semibold text-ink">Desainmu siap</h1>
        <ul className="flex flex-col gap-1 text-[15px] text-ink">
          {strands.map((s, i) => (
            <li key={i}>
              {`${strands.length > 1 ? `Gelang ${i + 1}: ` : ''}${strandLine(s, catalog)} · ${beadCount(s, catalog)} manik`}
            </li>
          ))}
          <li>{card.kind === 'foto' ? 'Kartu foto' : 'Kartu biasa'}</li>
          <li className="text-ink/70">Harga: harga dikonfirmasi admin</li>
        </ul>
        <CardPreview strands={strands} card={card} catalog={catalog} />
        <div className="flex flex-col gap-2">
          {short.status === 'menunggu' ? (
            <button
              type="button"
              disabled
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink/60 px-6 text-[15px] font-semibold text-white"
            >
              <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin" />
              Menyiapkan pesan…
            </button>
          ) : (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              Pesan via WhatsApp
            </a>
          )}
          <p className="text-center text-sm text-ink/70">Chat admin kebuka dengan rincian dan link desainmu. Harga dan ongkir dikonfirmasi admin di sana.</p>
          {card.kind === 'foto' && (
            <p className="text-center text-sm font-semibold text-ink">Jangan lupa kirim foto kartunya di chat ya.</p>
          )}
        </div>
        <Link
          href={source?.kind === 'koleksi' ? `/koleksi/${source.slug}` : '/rakit/editor'}
          className="flex min-h-12 w-full items-center justify-center rounded-full border border-ink/30 px-6 text-[15px] font-semibold text-ink"
        >
          {source?.kind === 'koleksi' ? 'Kembali ke produk' : 'Ubah desain'}
        </Link>
      </div>
    </Shell>
  );
}
