'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { StitchArt } from '@/components/StitchArt';
import { getCatalog } from '@/catalog';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';
import { PackVideo } from '@/kemas/PackVideo';

export const KEMAS_SEEN_KEY = 'sehati-kemas';
export const END_PAUSE_MS = 1200; // jeda setelah video selesai (zip tertutup), sebelum lanjut
const TRANSITION_MS = 1500;
const CAPTION = 'Gelangmu sedang dikemas dengan cinta…';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Spec 7.7: video kartu (berisi gelang customer) masuk pouch, penuh hanya untuk item pertama dalam satu
// kunjungan. Item berikutnya cukup transisi singkat jahitan pita. Kartu foto, "kurangi gerakan", dan video
// yang gagal dimuat atau ditolak diputar otomatis langsung ke /siap.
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
          <PackVideo strands={strands} catalog={getCatalog()} onDone={onFinished} onUnsupported={done} />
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
