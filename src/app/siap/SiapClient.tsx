'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Shell from '@/components/Shell';
import CardPreview from '@/components/CardPreview';
import { getCatalog } from '@/catalog';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';
import { SHOPEE_URL } from '@/order/config';
import { orderQuote, rupiah } from '@/order/price';
import { encodeDesign } from '@/order/share';
import { useShortLink } from '@/order/useShortLink';
import { beadCount, orderMessage, strandLine, whatsappLink } from '@/order/whatsapp';

// Dua langkah [Keputusan pemilik 2026-12-10]: konfirmasi desain lewat WhatsApp, lalu checkout di Shopee
// (gratis ongkir). Tidak dikunci: web tidak tahu kapan admin bilang oke, jadi customer cukup diingatkan.
// Kode desain (id link pendek) ditulis customer di catatan pesanan Shopee; admin membukanya di /d/<kode>.
// Pesan WhatsApp membawa link pendek /d/<id> begitu tersimpan. Selama menunggu (paling lama 4 detik) tombolnya
// terkunci, supaya tap cepat tidak memakai link panjang /desain#…; link panjang hanya cadangan kalau penyimpanan gagal.

const WA_EVENT = 'sehati-wa-terkirim';

// Sudah tap tombol WhatsApp untuk desain ini? Disimpan di sessionStorage, supaya tetap ingat
// kalau browser memuat ulang halaman sepulang dari aplikasi WhatsApp.
function useWaSent(kode: string | null): [boolean, () => void] {
  const key = kode ? `sehati-wa:${kode}` : null;
  const sent = useSyncExternalStore(
    cb => {
      window.addEventListener(WA_EVENT, cb);
      return () => window.removeEventListener(WA_EVENT, cb);
    },
    () => (key ? sessionStorage.getItem(key) === '1' : false),
    () => false,
  );
  const markSent = () => {
    if (!key) return;
    sessionStorage.setItem(key, '1');
    window.dispatchEvent(new Event(WA_EVENT));
  };
  return [sent, markSent];
}

const primary = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white';
const outline = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ink/30 px-6 text-[15px] font-semibold text-ink';

function StepTitle({ id, n, children }: { id: string; n: number; children: string }) {
  return (
    <h2 id={id} className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-soft font-sans text-sm text-accent-deep">{n}</span>
      {children}
    </h2>
  );
}

export default function SiapClient() {
  const ready = useRequireStrands();
  const mode = useBuilder(s => s.mode);
  const strands = useBuilder(s => s.strands);
  const card = useBuilder(s => s.card);
  const source = useBuilder(s => s.source);
  const catalog = getCatalog();
  const kode = ready ? encodeDesign({ strands, card: card.kind }) : null;
  const short = useShortLink(kode);
  const [waSent, markWaSent] = useWaSent(kode);
  const [copied, setCopied] = useState(false);
  if (!ready) return null;

  const kodeDesain = short.id?.toUpperCase() ?? null;
  const quote = orderQuote({ strands, card, source }, catalog);
  const designUrl = short.url ?? `${window.location.origin}/desain#${kode}`;
  const wa = whatsappLink(orderMessage({ mode, strands, card, source }, catalog, designUrl, { kodeDesain: kodeDesain ?? undefined }));
  const copyKode = () => {
    if (!kodeDesain) return;
    navigator.clipboard?.writeText(kodeDesain).then(() => setCopied(true), () => {});
  };

  return (
    <Shell>
      <div className="flex flex-col gap-5 pb-6">
        <h1 className="font-serif text-3xl font-semibold text-ink">Desainmu siap</h1>
        <ul className="flex flex-col gap-1 text-[15px] text-ink">
          {strands.map((s, i) => (
            <li key={i}>
              {`${strands.length > 1 ? `Gelang ${i + 1}: ` : ''}${strandLine(s, catalog)} · ${beadCount(s, catalog)} manik`}
            </li>
          ))}
          <li>{card.kind === 'foto' ? 'Kartu foto' : 'Kartu biasa'}</li>
        </ul>
        <CardPreview strands={strands} card={card} catalog={catalog} />

        {quote ? (
          <div className="flex flex-col gap-1 rounded-2xl bg-soft p-4 text-[15px] text-ink">
            <ul aria-label="Rincian harga" className="flex flex-col gap-1">
              {quote.lines.map(l => (
                <li key={l.label} className="flex justify-between gap-3">
                  <span>{l.label}</span>
                  <span className="tabular-nums">{rupiah(l.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-1 flex justify-between gap-3 border-t border-ink/15 pt-2 font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{rupiah(quote.total)}</span>
            </p>
            <p className="text-sm text-ink/70">Ongkir dan promo gratis ongkir mengikuti Shopee.</p>
          </div>
        ) : (
          <p className="text-[15px] text-ink/70">Harga: harga dikonfirmasi admin</p>
        )}

        <section aria-labelledby="langkah-wa" className="flex flex-col gap-2">
          <StepTitle id="langkah-wa" n={1}>Konfirmasi desain</StepTitle>
          <p className="text-sm text-ink/70">Kirim desainmu ke admin. Admin cek desain dan stok maniknya di chat.</p>
          {short.status === 'menunggu' ? (
            <button type="button" disabled className={`${primary} bg-ink/60`}>
              <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin" />
              Menyiapkan pesan…
            </button>
          ) : (
            <a href={wa} target="_blank" rel="noopener noreferrer" onClick={markWaSent} className={waSent ? outline : primary}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              Kirim desain ke WhatsApp
            </a>
          )}
          {card.kind === 'foto' && (
            <p className="text-sm font-semibold text-ink">Jangan lupa kirim foto kartunya di chat ya.</p>
          )}
        </section>

        <section aria-labelledby="langkah-shopee" className="flex flex-col gap-2">
          <StepTitle id="langkah-shopee" n={2}>Checkout di Shopee</StepTitle>
          <p className="text-sm text-ink/70">
            {quote
              ? `Pilih varian ${rupiah(quote.total)}, lalu tulis kode desain di catatan pesanan.`
              : 'Pilih varian sesuai harga dari admin, lalu tulis kode desain di catatan pesanan.'}
          </p>
          {short.status === 'siap' && kodeDesain ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-ink/30 px-4 py-2">
              <span className="font-mono text-lg font-semibold tracking-[0.2em] text-ink">{kodeDesain}</span>
              <button type="button" onClick={copyKode} className="min-h-11 rounded-full px-3 text-sm font-semibold text-accent-deep">
                {copied ? 'Kode disalin' : 'Salin kode'}
              </button>
            </div>
          ) : short.status === 'menunggu' ? (
            <p className="text-sm text-ink/60">Menyiapkan kode desain…</p>
          ) : (
            <p className="text-sm text-ink">Kode desain belum bisa dibuat, jadi tulis nomor WhatsApp kamu di catatan pesanan biar admin bisa mencocokkan.</p>
          )}
          {SHOPEE_URL ? (
            <a href={SHOPEE_URL} target="_blank" rel="noopener noreferrer" className={waSent ? primary : outline}>
              {waSent ? 'Checkout di Shopee' : 'Buka Shopee'}
            </a>
          ) : (
            <p className="text-sm text-ink/60">Link toko Shopee menyusul.</p>
          )}
          {!waSent && <p className="text-center text-sm text-ink/70">Checkout setelah admin oke di WhatsApp ya.</p>}
        </section>

        <Link href={source?.kind === 'koleksi' ? `/koleksi/${source.slug}` : '/rakit/editor'} className={outline}>
          {source?.kind === 'koleksi' ? 'Kembali ke produk' : 'Ubah desain'}
        </Link>
      </div>
    </Shell>
  );
}
