'use client';

import { useState } from 'react';
import type { Bead, BeadCategory, Catalog } from '@/catalog';

export type TrayTab = 'dasar' | 'hiasan';
interface Props {
  catalog: Catalog;
  tab: TrayTab;
  onTab: (tab: TrayTab) => void;
  onPick: (bead: Bead) => void;
  onWord: () => void;
  pendingId?: string;
}

const FILTERS: { id: BeadCategory; label: string }[] = [
  { id: 'huruf', label: 'Huruf' },
  { id: 'charm', label: 'Charm' },
  { id: 'bentuk', label: 'Bentuk' },
  { id: 'manik', label: 'Manik' },
];

export default function BeadTray({ catalog, tab, onTab, onPick, onWord, pendingId }: Props) {
  const [filter, setFilter] = useState<BeadCategory>('charm');
  const beads = catalog.beads.filter(b => b.layer === tab && (tab === 'dasar' || b.category === filter));
  const pill = (on: boolean) => `min-h-11 rounded-full border px-4 text-[15px] font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'}`;

  return (
    <section aria-label="Baki manik" className="flex flex-col gap-3">
      <div role="tablist" aria-label="Lapisan" className="flex gap-2">
        {(['dasar', 'hiasan'] as const).map(t => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => onTab(t)} className={pill(tab === t)}>
            {t === 'dasar' ? 'Dasar' : 'Hiasan'}
          </button>
        ))}
      </div>
      {tab === 'hiasan' && (
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map(f => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={pill(filter === f.id)}>
              {f.label}
            </button>
          ))}
          <button type="button" onClick={onWord} className="min-h-11 rounded-full bg-ink px-4 text-[15px] font-semibold text-white">
            Ketik nama
          </button>
        </div>
      )}
      <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto p-1">
        {beads.map(b => (
          <button
            key={b.id}
            type="button"
            aria-label={b.name}
            aria-disabled={!b.available}
            aria-pressed={pendingId === b.id}
            onClick={() => { if (b.available) onPick(b); }}
            className={`relative flex h-11 w-11 items-center justify-center rounded-full border ${
              pendingId === b.id ? 'border-accent bg-soft ring-2 ring-accent' : 'border-ink/15'
            } ${b.available ? '' : 'bg-ink/5 opacity-50 grayscale'}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- manik SVG kecil */}
            <img src={b.image} alt="" width={28} height={28} draggable={false} />
            {!b.available && (
              <span aria-hidden="true" className="absolute -bottom-1 rounded bg-ink/70 px-1 text-[9px] leading-4 text-white">habis</span>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
