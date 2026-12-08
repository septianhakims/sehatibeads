'use client';

import { useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';

export interface Crop { x: number; y: number; zoom: number }
interface Props {
  photoUrl: string;
  crop: Crop;
  onChange: (crop: Crop) => void;
  size?: number; // diameter lingkaran, px
}

const NUDGE = 0.02;

// Offset dalam pecahan diameter; foto tetap menutupi lingkaran bila |offset| <= (zoom - 1) / 2.
function clamp(crop: Crop): Crop {
  const zoom = Math.min(3, Math.max(1, crop.zoom));
  const lim = (zoom - 1) / 2;
  return { zoom, x: Math.min(lim, Math.max(-lim, crop.x)), y: Math.min(lim, Math.max(-lim, crop.y)) };
}

export default function PhotoCropper({ photoUrl, crop, onChange, size = 220 }: Props) {
  const drag = useRef<{ px: number; py: number; start: Crop } | null>(null);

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
        className="cursor-grab touch-none overflow-hidden rounded-full border border-ink/20 bg-soft outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- blob URL lokal */}
        <img
          src={photoUrl}
          alt=""
          draggable={false}
          className="h-full w-full select-none object-cover"
          style={{ transform: `translate(${crop.x * 100}%, ${crop.y * 100}%) scale(${crop.zoom})` }}
        />
      </div>
      <label className="flex w-full max-w-[260px] items-center gap-3 text-sm font-semibold text-ink">
        Zoom
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={crop.zoom}
          onChange={e => onChange(clamp({ ...crop, zoom: Number(e.target.value) }))}
          className="h-11 flex-1 accent-accent"
        />
      </label>
    </div>
  );
}
