'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import { StitchArt } from '@/components/StitchArt';
import { getCatalog } from '@/catalog';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';
import { RING_WIDTH_PCT, poseAt } from './track';

export const VIDEO_SRC = '/video/kemas.mp4';
export const VIDEO_SEEN_KEY = 'sehati-video-kemas';
const TRANSITION_MS = 1500;
const CAPTION = 'Gelangmu sedang dikemas dengan cinta…';
// Video sedikit diperbesar dari pojok kanan bawah supaya watermark pojok kiri atas terpotong.
const CROP_SCALE = 1.12;

// Spec 7.7: video diputar penuh hanya untuk item pertama dalam satu kunjungan.
// Item berikutnya cukup transisi singkat jahitan pita.
export default function KemasClient() {
  const router = useRouter();
  const ready = useRequireStrands();
  const [seen] = useState(() => typeof window !== 'undefined' && sessionStorage.getItem(VIDEO_SEEN_KEY) === '1');
  const strands = useBuilder(s => s.strands);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [ringPx, setRingPx] = useState(80);

  // Ukuran gelang mengikuti lebar video (RING_WIDTH_PCT persen).
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => setRingPx(Math.round((frame.offsetWidth * RING_WIDTH_PCT) / 100) || 80);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [ready, seen]);

  // Gelang customer mengikuti cubitan jari: posisi dibaca dari currentTime tiap frame.
  useEffect(() => {
    const video = videoRef.current;
    const ring = ringRef.current;
    if (!video || !ring) return;
    let raf = 0;
    const apply = () => {
      const p = poseAt(video.currentTime);
      ring.style.left = `${p.x}%`;
      ring.style.top = `${p.y}%`;
      ring.style.transform = `translateX(-50%) rotate(${p.rotate}deg) scaleY(${p.scaleY})`;
    };
    const loop = () => { apply(); raf = requestAnimationFrame(loop); };
    apply();
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  });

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
          <div ref={frameRef} className="relative aspect-video w-full overflow-hidden rounded-2xl bg-soft">
            <div className="absolute inset-0" style={{ transform: `scale(${CROP_SCALE})`, transformOrigin: 'right bottom' }}>
              <video
                ref={videoRef}
                data-testid="video-kemas"
                src={VIDEO_SRC}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={done}
                onError={done}
                className="h-full w-full object-cover"
              />
              <div
                ref={ringRef}
                data-testid="gelang-ikut-tangan"
                aria-hidden="true"
                className="pointer-events-none absolute"
                style={{ width: ringPx, height: ringPx, transformOrigin: 'top center', filter: 'drop-shadow(0 6px 5px rgba(74,58,62,0.28))' }}
              >
                {strands.map((strand, i) => (
                  <div
                    key={i}
                    className="absolute inset-0"
                    style={{ transform: i ? 'translate(18%, 6%)' : undefined, zIndex: strands.length - i }}
                  >
                    <BraceletView strand={strand} catalog={getCatalog()} size={ringPx} decorative />
                  </div>
                ))}
              </div>
            </div>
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
