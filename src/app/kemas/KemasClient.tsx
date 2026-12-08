'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { StitchArt } from '@/components/StitchArt';
import { useRequireStrands } from '@/builder/useRequireStrands';

export const VIDEO_SRC = '/video/kemas.mp4';
export const VIDEO_SEEN_KEY = 'sehati-video-kemas';
const TRANSITION_MS = 1500;
const CAPTION = 'Gelangmu sedang dikemas dengan cinta…';

// Spec 7.7: video diputar penuh hanya untuk item pertama dalam satu kunjungan.
// Item berikutnya cukup transisi singkat jahitan pita.
export default function KemasClient() {
  const router = useRouter();
  const ready = useRequireStrands();
  const [seen] = useState(() => typeof window !== 'undefined' && sessionStorage.getItem(VIDEO_SEEN_KEY) === '1');

  const done = useCallback(() => {
    sessionStorage.setItem(VIDEO_SEEN_KEY, '1');
    router.replace('/siap');
  }, [router]);

  useEffect(() => {
    if (!ready || !seen) return;
    const t = setTimeout(done, TRANSITION_MS);
    return () => clearTimeout(t);
  }, [ready, seen, done]);

  if (!ready) return null;

  return (
    <Shell>
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 text-center">
        {seen ? (
          <StitchArt kind="bow" width={140} animate />
        ) : (
          <video
            data-testid="video-kemas"
            src={VIDEO_SRC}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={done}
            onError={done}
            className="aspect-video w-full rounded-2xl bg-soft object-cover"
          />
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
