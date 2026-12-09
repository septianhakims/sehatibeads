'use client';

import { useSyncExternalStore } from 'react';
import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import CardPreview from '@/components/CardPreview';
import { findBead, formatCm, getCatalog, isTali } from '@/catalog';
import type { Bead, Catalog, Strand } from '@/catalog';
import { decodeDesign } from '@/order/share';
import type { DecodeResult } from '@/order/share';
import { beadCount, strandLine } from '@/order/whatsapp';

// Desain ada di bagian # link (tidak pernah dikirim ke server); dibaca setelah hydrate.
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const readHash = () => window.location.hash.slice(1);

function decode(code: string, catalog: Catalog): DecodeResult {
  try {
    return decodeDesign(decodeURIComponent(code), catalog);
  } catch {
    return { ok: false, reason: 'Link desain tidak lengkap atau rusak.' };
  }
}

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

// Halaman admin dari link WhatsApp: gelang, urutan manik bernomor, daftar ambil stok, dan kartu.
export default function DesainClient() {
  const code = useSyncExternalStore(subscribe, readHash, () => null);
  const catalog = getCatalog();
  if (code === null) return null;
  const result = decode(code, catalog);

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
          </>
        )}
      </div>
    </Shell>
  );
}
