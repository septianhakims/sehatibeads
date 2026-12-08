'use client';

import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, SyntheticEvent } from 'react';
import { ZOOM_MAX, ZOOM_MIN, clampCrop, photoStyle } from '@/card/crop';
import type { Crop } from '@/card/crop';

export type { Crop };
interface Props {
  photoUrl: string;
  crop: Crop;
  onChange: (crop: Crop) => void;
  size?: number; // diameter lingkaran, px
}

const NUDGE = 0.02;

// Ukuran asli foto (dibaca saat dimuat) untuk batas geser sesuai rasio foto.
export function useNaturalSize(url: string | undefined) {
  const [nat, setNat] = useState<{ url: string; w: number; h: number }>();
  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (url) setNat({ url, w: img.naturalWidth, h: img.naturalHeight });
  };
  const known = nat && nat.url === url ? nat : undefined;
  return { w: known?.w ?? 0, h: known?.h ?? 0, onLoad };
}

export default function PhotoCropper({ photoUrl, crop, onChange, size = 220 }: Props) {
  const drag = useRef<{ px: number; py: number; start: Crop } | null>(null);
  const nat = useNaturalSize(photoUrl);
  const clamp = (c: Crop) => clampCrop(c, nat.w, nat.h);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { px: e.clientX, py: e.clientY, start: crop };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    onChange(clamp({ ...d.start, x: d.start.x + (e.clientX - d.px) / size, y: d.start.y + (e.clientY - d.py) / size }));
  };
  const up = () => { drag.current = null; };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const dx = e.key === 'ArrowRight' ? NUDGE : e.key === 'ArrowLeft' ? -NUDGE : 0;
    const dy = e.key === 'ArrowDown' ? NUDGE : e.key === 'ArrowUp' ? -NUDGE : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    onChange(clamp({ ...crop, x: crop.x + dx, y: crop.y + dy }));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        role="group"
        aria-label="Geser foto"
        tabIndex={0}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        className="relative cursor-grab touch-none overflow-hidden rounded-full border border-ink/20 bg-soft outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL lokal */}
        <img
          src={photoUrl}
          alt=""
          draggable={false}
          onLoad={nat.onLoad}
          className="select-none object-cover"
          style={photoStyle(crop, nat.w, nat.h, size)}
        />
      </div>
      <label className="flex w-full max-w-[260px] items-center gap-3 text-sm font-semibold text-ink">
        Zoom
        <input
          type="range"
          min={ZOOM_MIN}
          max={ZOOM_MAX}
          step={0.1}
          value={crop.zoom}
          onChange={e => onChange(clamp({ ...crop, zoom: Number(e.target.value) }))}
          className="h-11 flex-1 accent-accent"
        />
      </label>
    </div>
  );
}
