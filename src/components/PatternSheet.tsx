'use client';

import { useState } from 'react';
import Sheet from './Sheet';
import { PATTERNS } from '@/bracelet/pattern';
import type { PatternId } from '@/bracelet/pattern';
import type { Catalog } from '@/catalog';

interface Props {
  catalog: Catalog;
  onApply: (beadIds: string[], pattern: PatternId) => void;
  onClose: () => void;
}

const MAX_COLORS = 4;

export default function PatternSheet({ catalog, onApply, onClose }: Props) {
  const [picked, setPicked] = useState<string[]>([]);
  const [pattern, setPattern] = useState<PatternId>('seling');
  const colors = catalog.beads.filter(b => b.layer === 'dasar');

  function toggle(id: string) {
    setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : p.length < MAX_COLORS ? [...p, id] : p));
  }

  return (
    <Sheet title="Isi pola" onClose={onClose}>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">1 · Pilih warna (2–4)</h3>
      <div className="mb-4 flex flex-wrap gap-2">
        {colors.map(b => {
          const order = picked.indexOf(b.id);
          return (
            <button
              key={b.id}
              type="button"
              aria-label={b.name}
              aria-pressed={order >= 0}
              aria-disabled={!b.available}
              onClick={() => { if (b.available) toggle(b.id); }}
              className={`relative h-11 w-11 rounded-full border-[3px] ${order >= 0 ? 'border-ink' : 'border-transparent'} ${b.available ? '' : 'opacity-40 grayscale'}`}
              style={{ backgroundColor: b.tone, boxShadow: '0 2px 3px rgba(120,60,80,.25)' }}
            >
              {order >= 0 && (
                <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">
                  {order + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/60">2 · Pilih pola</h3>
      <div className="mb-4 flex flex-wrap gap-2">
        {PATTERNS.map(p => (
          <button
            key={p.id}
            type="button"
            aria-pressed={pattern === p.id}
            onClick={() => setPattern(p.id)}
            className={`min-h-11 rounded-xl border px-3 py-2 text-left text-[13px] font-semibold ${pattern === p.id ? 'border-ink bg-ink text-white' : 'border-ink/20 text-ink'}`}
          >
            {p.label}
            <small className={`block text-[11px] font-medium ${pattern === p.id ? 'text-white/80' : 'text-ink/60'}`}>{p.hint}</small>
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={picked.length < 2}
        onClick={() => onApply(picked, pattern)}
        className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white disabled:opacity-40"
      >
        Pakai
      </button>
    </Sheet>
  );
}
