'use client';

import MiniRing, { MINI_RING_COUNT } from './MiniRing';
import { MODELS, fillPattern, modelMask } from '@/bracelet/pattern';
import type { ModelId } from '@/bracelet/pattern';
import { taliBead } from '@/catalog';
import type { Catalog } from '@/catalog';

interface Props {
  catalog: Catalog;
  value: ModelId;
  onChange: (model: ModelId) => void;
  previewIds: string[]; // warna untuk contoh gelang mini
  className?: string;
}

// Pilihan model gelang: penuh manik, atau ada bagian tali kosong. [Keputusan pemilik 2026-12-09]
// Katalog tanpa tali kosong tidak punya pilihan (selalu penuh), jadi tidak ditampilkan.
export default function ModelPicker({ catalog, value, onChange, previewIds, className = '' }: Props) {
  const tali = taliBead(catalog);
  if (!tali) return null;
  return (
    <div role="group" aria-label="Model gelang" className={`grid grid-cols-2 gap-2 ${className}`}>
      {MODELS.map(m => {
        const mask = modelMask(m.id, MINI_RING_COUNT);
        const colored = fillPattern(previewIds, 'seling', mask.filter(Boolean).length);
        let c = 0;
        const ids = mask.map(isBead => (isBead ? colored[c++] : tali.id));
        const on = value === m.id;
        return (
          <button
            key={m.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(m.id)}
            className={`flex min-h-11 items-center gap-2 rounded-2xl border p-2 text-left text-sm font-semibold ${on ? 'border-ink bg-ink text-white' : 'border-ink/20 text-ink'}`}
          >
            <MiniRing catalog={catalog} beadIds={ids} />
            <span>
              {m.label}
              <small className={`block text-xs font-medium ${on ? 'text-white/80' : 'text-ink/60'}`}>{m.hint}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
