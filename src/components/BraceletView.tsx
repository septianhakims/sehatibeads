'use client';

import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { findBead, isTali } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { filledLengthMm } from '@/bracelet/length';
import { angleAt, layoutRing, nearestByAngle, ringStartAngle } from '@/bracelet/layout';

gsap.registerPlugin(useGSAP);

interface Props {
  strand: Strand;
  catalog: Catalog;
  size: number;
  onBeadTap?: (uid: string, index: number) => void;
  onGapTap?: (index: number) => void;
  highlightUid?: string;
  decorative?: boolean; // true: hanya hiasan visual, disembunyikan dari pembaca layar
  // Seret: item yang canDrag-nya true bisa ditahan dan digeser muter di cincin; dilepas di titik sisip terdekat.
  canDrag?: (uid: string) => boolean;
  onDragMove?: (uid: string, gapIndex: number) => void;
}

interface Drag { uid: string; index: number; angle: number; gap: number }

const SHADOW = 'drop-shadow(0 1.5px 2px rgba(120,60,80,.25))';
const GAP_HIT = 20;
// Setengah lebar pita cincin yang bisa ditap (px): manik cuma ±14 px, jadi jari cukup mendarat di dekatnya.
const RING_BAND = 24;
// Jari harus bergeser sejauh ini (px) sebelum tekanan dianggap seretan, supaya tap biasa tidak ikut terseret.
const DRAG_THRESHOLD = 8;

export default function BraceletView({ strand, catalog, size, onBeadTap, onGapTap, highlightUid, decorative = false, canDrag, onDragMove }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prevUids = useRef<Set<string> | null>(null);
  // Seretan: ref untuk logika (event bisa datang sebelum render), state untuk menggambar bayangan.
  const press = useRef<{ uid: string; index: number; x: number; y: number } | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const suppressClick = useRef(false);

  const total = filledLengthMm(strand, catalog);
  const maxSize = (() => {
    // Ukuran terbesar dihitung dari lebar manik terlebar, dengan radius mengikuti rumus yang sama.
    // radius = size/2 - max/2, dan sizePx = w * 2πR/total, jadi max = wMax * 2π(size/2 - max/2)/total.
    const wMax = strand.items.reduce((m, it) => Math.max(m, findBead(catalog, it.beadId).widthMm), 0);
    if (total <= 0) return 0;
    const k = (2 * Math.PI * wMax) / total;
    return (k * size / 2) / (1 + k / 2);
  })();
  const radius = size / 2 - maxSize / 2;
  const placed = layoutRing(strand, catalog, radius);
  const half = size / 2;
  // Tali kosong tidak punya gambar: talinya digambar sebagai lingkaran di bawah manik, warnanya ikut tali gelang.
  const hasTali = placed.some(p => isTali(findBead(catalog, p.beadId)));
  const cordColor = catalog.cords.find(c => c.id === strand.cordId)?.swatch ?? '#EDEDED';

  useGSAP(() => {
    const current = new Set(strand.items.map(it => it.uid));
    const previous = prevUids.current;
    prevUids.current = current;
    if (!previous) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fresh = [...current].filter(uid => !previous.has(uid));
    if (fresh.length === 0 || !rootRef.current) return;
    const targets = fresh
      .map(uid => rootRef.current!.querySelector(`[data-bead-uid="${CSS.escape(uid)}"]`))
      .filter((el): el is Element => el !== null);
    gsap.fromTo(targets, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.7)', stagger: 0.02 });
  }, { scope: rootRef, dependencies: [strand.items] });

  // Titik sisip: gap i ada sebelum item i. Di cincin, gap setelah item terakhir
  // sama dengan gap 0, jadi hanya 0..n-1 yang dibuat. Strand kosong punya satu gap di bawah.
  const gaps: { index: number; x: number; y: number }[] = [];
  if (onGapTap || onDragMove) {
    if (total <= 0) {
      gaps.push({ index: 0, x: 0, y: radius });
    } else {
      let cumulative = 0;
      const start = ringStartAngle(strand, catalog); // sama dengan layoutRing, supaya titik sisip pas di sela manik
      for (let i = 0; i < strand.items.length; i++) {
        const a = angleAt(start, cumulative, total);
        gaps.push({ index: i, x: radius * Math.cos(a), y: radius * Math.sin(a) });
        cumulative += findBead(catalog, strand.items[i].beadId).widthMm;
      }
    }
  }

  // Tap jari ditangani di pembungkus: pilih manik (atau titik sisip) yang sudutnya paling dekat.
  // Tombol-tombolnya tetap ada untuk keyboard dan pembaca layar, tapi tidak menerima pointer
  // (pointer-events-none), jadi klik yang sampai ke tombol berasal dari keyboard dan sudah ditangani tombol itu.
  const gapAngles = gaps.map(p => Math.atan2(p.y, p.x));
  const placedAngles = placed.map(p => Math.atan2(p.y, p.x));
  function ringAngle(clientX: number, clientY: number) {
    const rect = rootRef.current!.getBoundingClientRect();
    const dx = clientX - rect.left - half;
    const dy = clientY - rect.top - half;
    return { angle: Math.atan2(dy, dx), onRing: Math.abs(Math.hypot(dx, dy) - radius) <= Math.max(RING_BAND, maxSize) };
  }

  function onRingClick(e: MouseEvent<HTMLDivElement>) {
    // Klik yang menyusul akhir seretan bukan tap.
    if (suppressClick.current) { suppressClick.current = false; return; }
    if ((e.target as HTMLElement).closest('button')) return;
    const { angle, onRing } = ringAngle(e.clientX, e.clientY);
    if (!onRing) return;
    if (onGapTap) {
      const g = nearestByAngle(gapAngles, angle);
      if (g >= 0) onGapTap(gaps[g].index);
    } else if (onBeadTap) {
      const i = nearestByAngle(placedAngles, angle);
      if (i >= 0) onBeadTap(placed[i].uid, i);
    }
  }
  const interactive = onBeadTap !== undefined || onGapTap !== undefined;

  // Seret hanya di luar mode titik sisip (di mode itu tap sudah memindahkan).
  const dragEnabled = onDragMove !== undefined && canDrag !== undefined && onGapTap === undefined;
  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    suppressClick.current = false;
    if (!dragEnabled || (e.target as HTMLElement).closest('button')) return;
    const { angle, onRing } = ringAngle(e.clientX, e.clientY);
    if (!onRing) return;
    const i = nearestByAngle(placedAngles, angle);
    if (i < 0 || !canDrag(placed[i].uid)) return;
    press.current = { uid: placed[i].uid, index: i, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const p = press.current;
    if (!p) return;
    if (!dragRef.current && Math.hypot(e.clientX - p.x, e.clientY - p.y) < DRAG_THRESHOLD) return;
    const { angle } = ringAngle(e.clientX, e.clientY);
    const g = nearestByAngle(gapAngles, angle);
    if (g < 0) return;
    dragRef.current = { uid: p.uid, index: p.index, angle, gap: gaps[g].index };
    setDrag(dragRef.current);
  }
  function endDrag(commit: boolean) {
    const d = dragRef.current;
    press.current = null;
    dragRef.current = null;
    setDrag(null);
    if (commit && d && onDragMove) {
      suppressClick.current = true;
      onDragMove(d.uid, d.gap);
    }
  }

  // Selama hiasan ditahan, gerakan jari tidak boleh menggulir halaman. Pendengar non-pasif
  // hanya membatalkan touchmove saat ada tekanan pada hiasan, jadi gulir dari bagian lain tetap jalan.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !dragEnabled) return;
    const block = (e: TouchEvent) => { if (press.current) e.preventDefault(); };
    el.addEventListener('touchmove', block, { passive: false });
    return () => el.removeEventListener('touchmove', block);
  }, [dragEnabled]);

  // Dibulatkan 2 desimal: selisih float sangat kecil antara server dan browser bikin hydration mismatch.
  const px = (n: number) => Math.round(n * 100) / 100;

  return (
    <div
      ref={rootRef}
      role={decorative ? undefined : 'group'}
      aria-label={decorative ? undefined : 'Pratinjau gelang'}
      aria-hidden={decorative ? true : undefined}
      className={interactive ? 'relative cursor-pointer select-none' : 'relative'}
      style={{ width: size, height: size, WebkitTouchCallout: 'none' }}
      onClick={interactive ? onRingClick : undefined}
      onPointerDown={dragEnabled ? onPointerDown : undefined}
      onPointerMove={dragEnabled ? onPointerMove : undefined}
      onPointerUp={dragEnabled ? () => endDrag(true) : undefined}
      onPointerCancel={dragEnabled ? () => endDrag(false) : undefined}
    >
      {hasTali && (
        <svg data-testid="tali-gelang" aria-hidden="true" width={size} height={size} className="pointer-events-none absolute inset-0">
          <circle cx={half} cy={half} r={px(radius)} fill="none" stroke="rgba(74,58,62,.25)" strokeWidth={3.4} />
          <circle cx={half} cy={half} r={px(radius)} fill="none" stroke={cordColor} strokeWidth={2} />
        </svg>
      )}
      {placed.map((p, i) => {
        const bead = findBead(catalog, p.beadId);
        const highlighted = p.uid === highlightUid;
        const face = isTali(bead) ? (
          // Potongan tali kosong: tidak ada yang digambar selain talinya; saat dipilih diberi lingkaran penanda.
          <span className={`block h-full w-full rounded-full ${highlighted ? 'outline outline-2 outline-accent' : ''}`} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- manik SVG/PNG dengan ukuran piksel pasti; next/image tidak perlu
          <img
            src={bead.image}
            alt={onBeadTap || decorative ? '' : bead.name}
            width={px(p.sizePx)}
            height={px(p.sizePx)}
            draggable={false}
            className={highlighted ? 'rounded-full outline outline-2 outline-accent' : undefined}
            style={{ display: 'block', width: px(p.sizePx), height: px(p.sizePx), filter: SHADOW }}
          />
        );
        // Elemen dalam saja yang dianimasikan (scale); posisi dan rotasi ada di pembungkus.
        const inner = (
          <span data-bead-uid={p.uid} style={{ display: 'block', width: '100%', height: '100%', opacity: drag?.uid === p.uid ? 0.25 : 1 }}>
            {face}
          </span>
        );
        const style = {
          position: 'absolute' as const,
          left: px(half + p.x),
          top: px(half + p.y),
          width: px(p.sizePx),
          height: px(p.sizePx),
          transform: `translate(-50%, -50%) rotate(${p.rotationDeg}deg)`,
        };
        return onBeadTap ? (
          <button
            key={p.uid}
            type="button"
            aria-label={bead.name}
            onClick={() => onBeadTap(p.uid, i)}
            className="pointer-events-none"
            style={{ ...style, padding: 0, border: 0, background: 'none' }}
          >
            {inner}
          </button>
        ) : (
          <div key={p.uid} style={style}>{inner}</div>
        );
      })}
      {onGapTap && gaps.map(g => (
        <button
          key={`gap-${g.index}`}
          type="button"
          aria-label={`Sisipkan di posisi ${g.index + 1}`}
          onClick={() => onGapTap(g.index)}
          className="pointer-events-none absolute flex items-center justify-center bg-transparent p-0"
          style={{ left: px(half + g.x), top: px(half + g.y), width: GAP_HIT, height: GAP_HIT, transform: 'translate(-50%, -50%)' }}
        >
          <span className="block h-1.5 w-1.5 rounded-full bg-accent-deep" />
        </button>
      ))}
      {drag && (() => {
        // Bayangan hiasan mengikuti jari di sepanjang cincin; titik tujuan ditandai.
        const p = placed[drag.index];
        const target = gaps.find(g => g.index === drag.gap);
        const s = p.sizePx * 1.3;
        return (
          <>
            {target && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-3 w-3 rounded-full bg-accent-deep ring-2 ring-white"
                style={{ left: px(half + target.x), top: px(half + target.y), transform: 'translate(-50%, -50%)' }}
              />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element -- bayangan manik yang sama, ukuran piksel pasti */}
            <img
              data-testid="hiasan-diseret"
              src={findBead(catalog, p.beadId).image}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute z-10"
              style={{
                left: px(half + radius * Math.cos(drag.angle)),
                top: px(half + radius * Math.sin(drag.angle)),
                width: px(s),
                height: px(s),
                transform: 'translate(-50%, -50%)',
                filter: 'drop-shadow(0 4px 6px rgba(120,60,80,.35))',
              }}
            />
          </>
        );
      })()}
    </div>
  );
}
