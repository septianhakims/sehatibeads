'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { filledLengthMm } from '@/bracelet/length';
import { angleAt, layoutRing } from '@/bracelet/layout';

gsap.registerPlugin(useGSAP);

interface Props {
  strand: Strand;
  catalog: Catalog;
  size: number;
  onBeadTap?: (uid: string, index: number) => void;
  onGapTap?: (index: number) => void;
  highlightUid?: string;
  decorative?: boolean; // true: hanya hiasan visual, disembunyikan dari pembaca layar
}

const SHADOW = 'drop-shadow(0 1.5px 2px rgba(120,60,80,.25))';
const GAP_HIT = 20;

export default function BraceletView({ strand, catalog, size, onBeadTap, onGapTap, highlightUid, decorative = false }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prevUids = useRef<Set<string> | null>(null);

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
  if (onGapTap) {
    if (total <= 0) {
      gaps.push({ index: 0, x: 0, y: radius });
    } else {
      let cumulative = 0;
      for (let i = 0; i < strand.items.length; i++) {
        const a = angleAt(Math.PI / 2, cumulative, total);
        gaps.push({ index: i, x: radius * Math.cos(a), y: radius * Math.sin(a) });
        cumulative += findBead(catalog, strand.items[i].beadId).widthMm;
      }
    }
  }

  // Dibulatkan 2 desimal: selisih float sangat kecil antara server dan browser bikin hydration mismatch.
  const px = (n: number) => Math.round(n * 100) / 100;

  return (
    <div
      ref={rootRef}
      role={decorative ? undefined : 'group'}
      aria-label={decorative ? undefined : 'Pratinjau gelang'}
      aria-hidden={decorative ? true : undefined}
      className="relative"
      style={{ width: size, height: size }}
    >
      {placed.map((p, i) => {
        const bead = findBead(catalog, p.beadId);
        const highlighted = p.uid === highlightUid;
        const img = (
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
        const inner = <span data-bead-uid={p.uid} style={{ display: 'block', width: '100%', height: '100%' }}>{img}</span>;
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
          className="absolute flex items-center justify-center bg-transparent p-0"
          style={{ left: px(half + g.x), top: px(half + g.y), width: GAP_HIT, height: GAP_HIT, transform: 'translate(-50%, -50%)' }}
        >
          <span className="block h-1.5 w-1.5 rounded-full bg-accent/40" />
        </button>
      ))}
    </div>
  );
}
