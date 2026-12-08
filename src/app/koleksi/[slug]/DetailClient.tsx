'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import CordPicker from '@/components/CordPicker';
import type { CordChoice } from '@/components/CordPicker';
import { useBuilder } from '@/builder/store';
import { getCatalog } from '@/catalog';
import type { Catalog, CollectionDesign } from '@/catalog';
import { hasUnavailableBead } from '@/catalog/availability';

const rupiah = new Intl.NumberFormat('id-ID');
const primary = 'min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40';
const outline = 'min-h-12 w-full rounded-full border border-ink/30 px-6 text-[15px] font-semibold text-ink disabled:opacity-40';

export default function DetailClient({ design, catalog = getCatalog() }: { design: CollectionDesign; catalog?: Catalog }) {
  const router = useRouter();
  const params = useSearchParams();
  const dispatch = useBuilder(s => s.dispatch);
  const [choice, setChoice] = useState<CordChoice>({ cordId: design.strand.cordId, wristCm: design.strand.wristCm });

  const soldOut = hasUnavailableBead(design.strand, catalog) || !catalog.cords.find(c => c.id === choice.cordId)?.available;

  function begin(to: string, withPartner = false) {
    const { cordId, wristCm } = choice;
    if (cordId === undefined || wristCm === undefined) return;
    dispatch({
      type: 'start',
      mode: params.get('mode') === 'couple' ? 'couple' : 'single',
      strand: design.strand,
      source: { kind: 'koleksi', slug: design.slug },
    });
    if (cordId !== design.strand.cordId) dispatch({ type: 'setCord', cordId });
    if (wristCm !== design.strand.wristCm) dispatch({ type: 'setWrist', wristCm });
    if (withPartner && params.get('mode') === 'couple') dispatch({ type: 'makePartner' });
    router.push(to);
  }

  return (
    <Shell>
      <div className="flex flex-col gap-5 pb-8 pt-2">
        <div className="flex justify-center">
          <BraceletView strand={design.strand} catalog={catalog} size={280} />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-4xl font-semibold text-ink">{design.name}</h1>
          <p className="text-ink/80">{design.description}</p>
          <p className="font-semibold text-ink">
            {design.priceIdr === null ? 'harga dikonfirmasi admin' : `Rp ${rupiah.format(design.priceIdr)}`}
          </p>
          {soldOut && <p className="text-sm font-semibold text-ink/60">sementara habis</p>}
        </div>
        <CordPicker value={choice} onChange={setChoice} catalog={catalog} />
        <div className="flex flex-col gap-3">
          <button type="button" disabled={soldOut} onClick={() => begin('/kartu', true)} className={primary}>Beli apa adanya</button>
          <button type="button" disabled={soldOut} onClick={() => begin('/rakit/editor')} className={outline}>Remix desain ini</button>
        </div>
      </div>
    </Shell>
  );
}
