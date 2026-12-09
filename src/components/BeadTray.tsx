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
  cordColor?: string; // warna tali gelang, untuk ikon "Tali kosong"
}

const FILTERS: { id: BeadCategory; label: string }[] = [
  { id: 'huruf', label: 'Huruf' },
  { id: 'charm', label: 'Charm' },
  { id: 'bentuk', label: 'Bentuk' },
  { id: 'manik', label: 'Manik' },
];

export default function BeadTray({ catalog, tab, onTab, onPick, onWord, cordColor = '#EDEDED' }: Props) {
  const [filter, setFilter] = useState<BeadCategory>('charm');
  const beads = catalog.beads.filter(b => b.layer === tab && (tab === 'dasar' || b.category === filter));
  // Lapisan (Dasar/Hiasan) berupa sakelar dua sisi; kategori hiasan berupa chip kecil, supaya keduanya tidak tertukar.
  const segment = (on: boolean) => `min-h-11 flex-1 rounded-full text-[15px] font-semibold transition-colors ${on ? 'bg-white text-ink shadow-sm' : 'text-ink/60'}`;
  const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/15 text-ink/80'}`;

  return (
    <section aria-label="Baki manik" className="flex flex-col gap-3">
      <div role="tablist" aria-label="Lapisan" className="flex rounded-full bg-ink/5 p-1">
        {(['dasar', 'hiasan'] as const).map(t => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => onTab(t)} className={segment(tab === t)}>
            {t === 'dasar' ? 'Dasar' : 'Hiasan'}
          </button>
        ))}
      </div>
      {tab === 'hiasan' && (
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map(f => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className={chip(filter === f.id)}>
              {f.label}
            </button>
          ))}
          <button type="button" onClick={onWord} className="min-h-11 rounded-full border border-dashed border-accent px-4 text-sm font-semibold text-ink">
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
            onClick={() => { if (b.available) onPick(b); }}
            className={`relative flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 ${b.available ? '' : 'bg-ink/5'}`}
          >
            {b.category === 'tali' ? (
              // Tali kosong: potongan tali polos, warnanya ikut tali gelang.
              <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" className={b.available ? undefined : 'opacity-40'}>
                <path d="M3 17c5-6 17-6 22 0" fill="none" stroke="rgba(74,58,62,.35)" strokeWidth="4" strokeLinecap="round" />
                <path d="M3 17c5-6 17-6 22 0" fill="none" stroke={cordColor} strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            ) : (
              <>
                {/* Yang dipudarkan cuma gambarnya, supaya label "habis" tetap jelas terbaca. */}
                {/* eslint-disable-next-line @next/next/no-img-element -- manik SVG kecil */}
                <img src={b.image} alt="" width={28} height={28} draggable={false} className={b.available ? undefined : 'opacity-40 grayscale'} />
              </>
            )}
            {!b.available && (
              <span aria-hidden="true" className="absolute -bottom-1.5 rounded-full bg-ink px-1.5 text-[11px] font-semibold leading-4 text-white">habis</span>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
