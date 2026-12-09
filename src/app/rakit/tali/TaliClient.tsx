'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Shell from '@/components/Shell';
import CordPicker from '@/components/CordPicker';
import type { CordChoice } from '@/components/CordPicker';
import ModelPicker from '@/components/ModelPicker';
import { baseColors, buildBase, guessModel } from '@/bracelet/pattern';
import type { ModelId } from '@/bracelet/pattern';
import { resizeBase } from '@/bracelet/resize';
import { useBuilder } from '@/builder/store';
import { useMounted } from '@/builder/useMounted';
import { colorBeads, getCatalog } from '@/catalog';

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
  const fromNol = params.get('from') === 'nol';
  const mode = params.get('mode') === 'couple' ? 'couple' : 'single';
  const catalog = getCatalog();
  // Rakit dari nol: model gelang dipilih di sini (keputusan pemilik 2026-12-09). Kembali dari editor:
  // model awal = model desain yang sedang dikerjakan, dan desain baru dibangun ulang kalau modelnya diganti.
  const mounted = useMounted(); // sessionStorage baru dibaca setelah hydrate
  const existing = useBuilder(s => (mounted && fromNol && s.source?.kind === 'nol' && s.mode === mode ? s.strands[s.active] : undefined));
  const startColors = colorBeads(catalog).filter(b => b.available).slice(0, 2).map(b => b.id);
  const currentModel: ModelId = existing ? guessModel(existing, catalog) : 'penuh';
  const [pickedModel, setPickedModel] = useState<ModelId>();
  const model = pickedModel ?? currentModel;

  useEffect(() => {
    if (unknownInspiration) router.replace('/rakit/inspirasi');
  }, [unknownInspiration, router]);

  const rawNext = params.get('next');
  const next = rawNext !== null && rawNext.startsWith('/rakit/') ? rawNext : DEFAULT_NEXT;
  const ready = choice.cordId !== undefined && choice.wristCm !== undefined;
  // Alasan Lanjut masih nonaktif.
  const hint = ready
    ? undefined
    : choice.cordId === undefined && choice.wristCm === undefined
      ? 'Pilih tali dan ukuran pergelangan dulu.'
      : choice.cordId === undefined
        ? 'Pilih tali dulu.'
        : 'Pilih ukuran pergelangan dulu.';

  function proceed() {
    if (choice.cordId === undefined || choice.wristCm === undefined) return;
    const { cordId, wristCm } = choice;
    if (inspiration) {
      const strand = resizeBase({ ...inspiration.strand, cordId, wristCm }, getCatalog());
      dispatch({ type: 'start', mode, strand, source: { kind: 'inspirasi', slug: inspiration.slug } });
    } else if (fromNol) {
      const state = useBuilder.getState();
      const current = state.strands[state.active];
      if (current && state.source?.kind === 'nol' && state.mode === mode) {
        // Kembali dari editor: desain dipertahankan, hanya tali/ukuran gelang aktif yang diganti.
        if (cordId !== current.cordId) dispatch({ type: 'setCord', cordId });
        if (wristCm !== current.wristCm) dispatch({ type: 'setWrist', wristCm });
        // Model diganti: manik dasar disusun ulang dengan warna yang sama, hiasan tetap (bisa di-undo).
        if (model !== guessModel(current, catalog)) {
          const s = useBuilder.getState();
          const colors = baseColors(s.strands[s.active], catalog);
          dispatch({ type: 'applyPattern', beadIds: colors.length > 0 ? colors : startColors, pattern: 'seling', model });
        }
      } else {
        const strand = buildBase({ cordId, wristCm, items: [] }, startColors, 'seling', catalog, undefined, model);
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
        {fromNol && (
          <section aria-labelledby="model-gelang-heading" className="flex flex-col gap-3">
            <h2 id="model-gelang-heading" className="font-serif text-2xl font-semibold text-ink">Model gelang</h2>
            <p className="text-sm text-ink/70">Bagian yang kosong jadi tali polos. Masih bisa diubah di editor.</p>
            <ModelPicker
              catalog={catalog}
              value={model}
              onChange={setPickedModel}
              previewIds={existing && baseColors(existing, catalog).length >= 2 ? baseColors(existing, catalog) : startColors}
            />
          </section>
        )}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!ready}
            aria-describedby={hint ? 'tali-lanjut-hint' : undefined}
            onClick={proceed}
            className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
          >
            Lanjut
          </button>
          {hint && <p id="tali-lanjut-hint" className="text-center text-sm text-ink/70">{hint}</p>}
        </div>
      </div>
    </Shell>
  );
}
