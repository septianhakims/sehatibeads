'use client';

import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import CardPreview from '@/components/CardPreview';
import { findBead, formatCm, getCatalog, isTali } from '@/catalog';
import type { Bead, Catalog, Strand } from '@/catalog';
import { orderQuote, rupiah } from '@/order/price';
import { decodeDesign } from '@/order/share';
import { beadCount, strandLine } from '@/order/whatsapp';

const taliCm = (mm: number) => `${formatCm(Math.round(mm) / 10)} cm`;

function BeadIcon({ bead }: { bead: Bead }) {
  // eslint-disable-next-line @next/next/no-img-element -- manik kecil dengan ukuran piksel pasti
  return <img src={bead.image} alt="" width={22} height={22} className="shrink-0" />;
}

// Urutan memasukkan manik ke tali, mulai dari simpul. Tali kosong berurutan jadi satu baris tanpa nomor.
function Sequence({ strand, catalog }: { strand: Strand; catalog: Catalog }) {
  const rows: { key: string; bead?: Bead; n?: number; mm?: number }[] = [];
  let n = 0;
  for (const it of strand.items) {
    const bead = findBead(catalog, it.beadId);
    if (isTali(bead)) {
      const last = rows[rows.length - 1];
      if (last?.mm !== undefined) last.mm += bead.widthMm;
      else rows.push({ key: it.uid, mm: bead.widthMm });
    } else {
      rows.push({ key: it.uid, bead, n: ++n });
    }
  }
  return (
    <ol aria-label="Urutan manik" className="flex flex-col gap-1 text-[15px] text-ink">
      {rows.map(r =>
        r.bead ? (
          <li key={r.key} className="flex items-center gap-2">
            <span className="w-7 text-right text-sm tabular-nums text-ink/60">{r.n}</span>
            <BeadIcon bead={r.bead} />
            {r.bead.name}
          </li>
        ) : (
          <li key={r.key} className="ml-9 border-l-2 border-dashed border-ink/25 py-1 pl-3 text-sm text-ink/70">
            {`Tali kosong ${taliCm(r.mm ?? 0)}`}
          </li>
        ),
      )}
    </ol>
  );
}

// Daftar ambil stok: jumlah per jenis manik, urut kemunculan pertama, plus panjang total tali kosong.
function PickList({ strand, catalog }: { strand: Strand; catalog: Catalog }) {
  const counts = new Map<string, number>();
  let taliMm = 0;
  for (const it of strand.items) {
    const bead = findBead(catalog, it.beadId);
    if (isTali(bead)) taliMm += bead.widthMm;
    else counts.set(bead.id, (counts.get(bead.id) ?? 0) + 1);
  }
  return (
    <ul aria-label="Jumlah per jenis" className="flex flex-col gap-1 text-[15px] text-ink">
      {[...counts].map(([id, c]) => {
        const bead = findBead(catalog, id);
        return (
          <li key={id} className="flex items-center gap-2">
            <BeadIcon bead={bead} />
            {bead.name}
            <span className="ml-auto font-semibold tabular-nums">×{c}</span>
          </li>
        );
      })}
      {taliMm > 0 && (
        <li className="flex items-center gap-2 pl-[30px]">
          Tali kosong
          <span className="ml-auto font-semibold tabular-nums">{taliCm(taliMm)}</span>
        </li>
      )}
    </ul>
  );
}

// Halaman admin dari link WhatsApp (/desain#… atau /d/<id>): gelang, urutan manik bernomor,
// daftar ambil stok, dan kartu. kode = kode desain mentah (format share.ts).
export default function DesainView({ kode }: { kode: string }) {
  const catalog = getCatalog();
  const result = decodeDesign(kode, catalog);
  // Link desain tidak membawa asal koleksi, jadi harga dihitung dari gelangnya (harga model + hiasan).
  const quote = result.ok ? orderQuote({ strands: result.design.strands, card: { kind: result.design.card } }, catalog) : null;

  return (
    <Shell>
      <div className="flex flex-col gap-6 pb-8">
        <h1 className="font-serif text-3xl font-semibold text-ink">Desain pesanan</h1>
        {!result.ok ? (
          <p role="alert" className="rounded-2xl bg-soft p-4 text-[15px] text-ink">
            {result.reason} Minta customer kirim ulang link dari halaman &ldquo;Desainmu siap&rdquo;.
          </p>
        ) : (
          <>
            <p className="text-sm text-ink/70">Masukkan manik ke tali sesuai nomor, mulai dari simpul.</p>
            {result.design.strands.map((s, i) => {
              const couple = result.design.strands.length > 1;
              return (
                <section key={i} aria-labelledby={`gelang-${i}`} className="flex flex-col gap-3">
                  <h2 id={`gelang-${i}`} className="font-serif text-2xl font-semibold text-ink">{couple ? `Gelang ${i + 1}` : 'Gelang'}</h2>
                  <p className="text-[15px] text-ink">{`${strandLine(s, catalog)} · ${beadCount(s, catalog)} manik`}</p>
                  <div className="flex justify-center">
                    <BraceletView strand={s} catalog={catalog} size={220} decorative />
                  </div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/60">Urutan manik</h3>
                  <Sequence strand={s} catalog={catalog} />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/60">Jumlah per jenis</h3>
                  <PickList strand={s} catalog={catalog} />
                </section>
              );
            })}
            <section aria-labelledby="kartu" className="flex flex-col gap-3">
              <h2 id="kartu" className="font-serif text-2xl font-semibold text-ink">Kartu</h2>
              {result.design.card === 'foto' ? (
                <p className="text-[15px] text-ink">Kartu foto: foto dari customer dikirim lewat chat WhatsApp.</p>
              ) : (
                <CardPreview strands={result.design.strands} card={{ kind: 'biasa' }} catalog={catalog} />
              )}
            </section>
            <section aria-labelledby="harga" className="flex flex-col gap-3">
              <h2 id="harga" className="font-serif text-2xl font-semibold text-ink">Harga</h2>
              {quote ? (
                <>
                  <ul aria-label="Rincian harga" className="flex flex-col gap-1 text-[15px] text-ink">
                    {quote.lines.map((l, i) => (
                      <li key={i} className="flex justify-between gap-3">
                        <span>{l.label}</span>
                        <span className="tabular-nums">{rupiah(l.amount)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="flex justify-between gap-3 border-t border-ink/15 pt-2 text-ink">
                    <span className="font-semibold">Total harga</span>
                    <span className="font-semibold tabular-nums">{rupiah(quote.total)}</span>
                  </p>
                </>
              ) : (
                <p className="text-[15px] text-ink">Harga model ini belum ada di daftar harga, hitung manual dulu.</p>
              )}
            </section>
          </>
        )}
      </div>
    </Shell>
  );
}
