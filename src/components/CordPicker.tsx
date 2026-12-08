'use client';

import { useId } from 'react';
import { getCatalog } from '@/catalog';
import type { Catalog } from '@/catalog';
import WristPicker from '@/components/WristPicker';

export interface CordChoice { cordId?: string; wristCm?: number }
interface Props {
  value: CordChoice;
  onChange: (next: CordChoice) => void;
  catalog?: Catalog;
}

export default function CordPicker({ value, onChange, catalog = getCatalog() }: Props) {
  const id = useId();
  const cordHeading = `${id}-cord`;

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby={cordHeading} className="flex flex-col gap-3">
        <h2 id={cordHeading} className="font-serif text-2xl font-semibold text-ink">Pilih tali</h2>
        {catalog.cords.map(cord => {
          const selected = value.cordId === cord.id;
          return (
            <button
              key={cord.id}
              type="button"
              aria-pressed={selected}
              aria-disabled={!cord.available}
              onClick={() => { if (cord.available) onChange({ ...value, cordId: cord.id }); }}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border p-3 text-left ${
                !cord.available
                  ? 'border-ink/10 bg-ink/5 text-ink/40'
                  : selected
                    ? 'border-accent bg-soft text-ink'
                    : 'border-ink/20 text-ink'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-8 w-8 shrink-0 rounded-full border border-ink/20 ${cord.available ? '' : 'grayscale'}`}
                style={{ backgroundColor: cord.swatch }}
              />
              <span className="flex flex-col">
                <span className="text-[15px] font-semibold">{cord.name}</span>
                <span className="text-sm">{cord.available ? cord.note : 'Sementara habis'}</span>
              </span>
            </button>
          );
        })}
      </section>

      <WristPicker value={value.wristCm} onChange={wristCm => onChange({ ...value, wristCm })} catalog={catalog} />
    </div>
  );
}
