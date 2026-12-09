'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { StitchArt } from '@/components/StitchArt';
import { getCatalog } from '@/catalog';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';

export const KEMAS_SEEN_KEY = 'sehati-kemas';
export const END_PAUSE_MS = 1200; // jeda setelah pouch selesai berputar, sebelum lanjut
const TRANSITION_MS = 1500;
const CAPTION = 'Gelangmu sedang dikemas dengan cinta…';

// three.js besar (~425 KB): diunduh hanya di sini dan dimuat lebih dulu di langkah kartu.
const PackScene = dynamic(() => import('@/pack3d/PackScene').then(m => m.PackScene), {
  ssr: false,
  loading: () => (
    <div role="status" className="flex h-full w-full items-center justify-center text-sm text-ink/60">
      Menyiapkan kemasan…
    </div>
  ),
});

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Spec 7.7: animasi 3D kartu masuk pouch, penuh hanya untuk item pertama dalam satu kunjungan.
// Item berikutnya cukup transisi singkat jahitan pita. Kartu foto, HP tanpa WebGL, dan "kurangi gerakan"
// langsung ke /siap.
export default function KemasClient() {
  const router = useRouter();
  const ready = useRequireStrands();
  const strands = useBuilder(s => s.strands);
  const cardKind = useBuilder(s => s.card.kind);
  const [seen] = useState(() => typeof window !== 'undefined' && sessionStorage.getItem(KEMAS_SEEN_KEY) === '1');
  const [calm] = useState(prefersReducedMotion);
  const [finished, setFinished] = useState(false);
  const direct = cardKind !== 'biasa' || calm;

  const done = useCallback(() => {
    sessionStorage.setItem(KEMAS_SEEN_KEY, '1');
    router.replace('/siap');
  }, [router]);

  useEffect(() => {
    if (ready && direct) router.replace('/siap');
  }, [ready, direct, router]);

  useEffect(() => {
    if (!ready || direct || !(seen || finished)) return;
    const t = setTimeout(done, seen ? TRANSITION_MS : END_PAUSE_MS);
    return () => clearTimeout(t);
  }, [ready, direct, seen, finished, done]);

  const onFinished = useCallback(() => setFinished(true), []);

  if (!ready || direct) return null;

  return (
    <Shell nav={false}>
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 text-center">
        {seen ? (
          <StitchArt kind="bow" width={140} animate />
        ) : (
          <div className="h-[460px] w-full overflow-hidden rounded-3xl bg-[#F6EFEC]">
            <PackScene strands={strands} catalog={getCatalog()} onDone={onFinished} onUnsupported={done} />
          </div>
        )}
        <p className="font-serif text-xl italic text-ink">{CAPTION}</p>
        {!seen && (
          <button
            type="button"
            onClick={done}
            className="min-h-11 rounded-full px-6 text-sm font-semibold text-ink/70 underline underline-offset-4"
          >
            Lewati
          </button>
        )}
      </div>
    </Shell>
  );
}
