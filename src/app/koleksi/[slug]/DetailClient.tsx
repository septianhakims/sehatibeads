'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import CollectionLabel, { CoupleChip } from '@/components/CollectionLabel';
import WristPicker from '@/components/WristPicker';
import { resizeBase } from '@/bracelet/resize';
import { useBuilder } from '@/builder/store';
import { getCatalog } from '@/catalog';
import type { Catalog, CollectionDesign } from '@/catalog';
import { designUnavailable } from '@/catalog/availability';

const rupiah = new Intl.NumberFormat('id-ID');
const primary = 'min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40';

// Baris foto yang digeser; titik kecil menandai foto yang tampil.
function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="flex w-full snap-x snap-mandatory overflow-x-auto rounded-2xl [scrollbar-width:none]"
        onScroll={e => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- foto katalog statis dari /public; next/image tidak perlu
          <img key={src} src={src} alt={`${name}, foto ${i + 1}`} className="aspect-[4/5] w-full shrink-0 snap-center object-cover" />
        ))}
      </div>
      {photos.length > 1 && (
        <div aria-hidden="true" className="flex gap-2">
          {photos.map((src, i) => (
            <span key={src} className={`h-2 w-2 rounded-full ${i === index ? 'bg-accent' : 'bg-ink/20'}`} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DetailClient({ design, catalog = getCatalog() }: { design: CollectionDesign; catalog?: Catalog }) {
  const router = useRouter();
  const dispatch = useBuilder(s => s.dispatch);
  const [wrist, setWrist] = useState<number | undefined>(design.strand.wristCm);
  const [wrist2, setWrist2] = useState<number | undefined>(design.partner?.wristCm);
  const soldOut = designUnavailable(design, catalog);

  function order() {
    if (wrist === undefined) return;
    const strand = resizeBase({ ...design.strand, wristCm: wrist }, catalog);
    const partner = design.partner && wrist2 !== undefined ? resizeBase({ ...design.partner, wristCm: wrist2 }, catalog) : undefined;
    if (design.partner && !partner) return;
    dispatch({ type: 'start', mode: partner ? 'couple' : 'single', strand, partner, source: { kind: 'koleksi', slug: design.slug } });
    router.push('/kartu');
  }

  return (
    <Shell>
      <div className="flex flex-col gap-5 pb-8 pt-2">
        {design.photos.length > 0 ? (
          <Gallery photos={design.photos} name={design.name} />
        ) : (
          <div className="flex flex-col items-center gap-2">
            <BraceletView strand={design.strand} catalog={catalog} size={design.partner ? 200 : 280} decorative />
            {design.partner && <BraceletView strand={design.partner} catalog={catalog} size={200} decorative />}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <CollectionLabel />
            {design.partner && <CoupleChip />}
          </div>
          <h1 className="font-serif text-4xl font-semibold text-ink">{design.name}</h1>
          <p className="text-ink/80">{design.description}</p>
          <p className="font-semibold text-ink">
            {design.priceIdr === null ? 'harga dikonfirmasi admin' : `Rp ${rupiah.format(design.priceIdr)}`}
          </p>
          {soldOut && <p className="text-sm font-semibold text-ink/60">sementara habis</p>}
        </div>
        {design.partner ? (
          <>
            <section aria-labelledby="detail-gelang-1" className="flex flex-col gap-3">
              <h2 id="detail-gelang-1" className="font-serif text-3xl font-semibold text-ink">Gelang 1</h2>
              <WristPicker value={wrist} onChange={setWrist} catalog={catalog} />
            </section>
            <section aria-labelledby="detail-gelang-2" className="flex flex-col gap-3">
              <h2 id="detail-gelang-2" className="font-serif text-3xl font-semibold text-ink">Gelang 2</h2>
              <WristPicker value={wrist2} onChange={setWrist2} catalog={catalog} />
            </section>
          </>
        ) : (
          <WristPicker value={wrist} onChange={setWrist} catalog={catalog} />
        )}
        <button type="button" disabled={soldOut} onClick={order} className={primary}>Pesan</button>
      </div>
    </Shell>
  );
}
