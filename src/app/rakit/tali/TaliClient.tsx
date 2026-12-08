'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Shell from '@/components/Shell';
import CordPicker from '@/components/CordPicker';
import type { CordChoice } from '@/components/CordPicker';
import { buildBase } from '@/bracelet/pattern';
import { resizeBase } from '@/bracelet/resize';
import { useBuilder } from '@/builder/store';
import { getCatalog } from '@/catalog';

const DEFAULT_NEXT = '/rakit/editor';

export default function TaliClient() {
  const router = useRouter();
  const params = useSearchParams();
  const dispatch = useBuilder(s => s.dispatch);
  const fromInspirasi = params.get('from') === 'inspirasi';
  const inspiration = fromInspirasi ? getCatalog().inspirations.find(i => i.slug === params.get('slug')) : undefined;
  // Tali dan ukuran terisi dari desain inspirasi; pelanggan boleh mengubahnya.
  const [choice, setChoice] = useState<CordChoice>(
    inspiration ? { cordId: inspiration.strand.cordId, wristCm: inspiration.strand.wristCm } : {},
  );
  const unknownInspiration = fromInspirasi && !inspiration;

  useEffect(() => {
    if (unknownInspiration) router.replace('/rakit/inspirasi');
  }, [unknownInspiration, router]);

  const rawNext = params.get('next');
  const next = rawNext !== null && rawNext.startsWith('/rakit/') ? rawNext : DEFAULT_NEXT;
  const ready = choice.cordId !== undefined && choice.wristCm !== undefined;

  function proceed() {
    if (choice.cordId === undefined || choice.wristCm === undefined) return;
    const { cordId, wristCm } = choice;
    if (inspiration) {
      const mode = params.get('mode') === 'couple' ? 'couple' : 'single';
      const strand = resizeBase({ ...inspiration.strand, cordId, wristCm }, getCatalog());
      dispatch({ type: 'start', mode, strand, source: { kind: 'inspirasi', slug: inspiration.slug } });
    } else if (params.get('from') === 'nol') {
      const mode = params.get('mode') === 'couple' ? 'couple' : 'single';
      const state = useBuilder.getState();
      const current = state.strands[state.active];
      if (current && state.source?.kind === 'nol' && state.mode === mode) {
        // Kembali dari editor: desain dipertahankan, hanya tali/ukuran gelang aktif yang diganti.
        if (cordId !== current.cordId) dispatch({ type: 'setCord', cordId });
        if (wristCm !== current.wristCm) dispatch({ type: 'setWrist', wristCm });
      } else {
        const catalog = getCatalog();
        const ids = catalog.beads.filter(b => b.layer === 'dasar' && b.available).slice(0, 2).map(b => b.id);
        const strand = buildBase({ cordId, wristCm, items: [] }, ids, 'seling', catalog);
        dispatch({ type: 'start', mode, strand, source: { kind: 'nol' } });
      }
    }
    const sep = next.includes('?') ? '&' : '?';
    router.push(`${next}${sep}cord=${encodeURIComponent(cordId)}&wrist=${wristCm}`);
  }

  if (unknownInspiration) return null;
  return (
    <Shell>
      <div className="flex flex-col gap-6 pb-8 pt-2">
        <h1 className="font-serif text-4xl font-semibold text-ink">Tali & ukuran</h1>
        <CordPicker value={choice} onChange={setChoice} />
        <button
          type="button"
          disabled={!ready}
          onClick={proceed}
          className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
        >
          Lanjut
        </button>
      </div>
    </Shell>
  );
}
