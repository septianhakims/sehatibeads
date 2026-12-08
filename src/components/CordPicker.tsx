'use client';

import { useState } from 'react';
import { getCatalog } from '@/catalog';
import type { Catalog } from '@/catalog';

export interface CordChoice { cordId?: string; wristCm?: number }
interface Props {
  value: CordChoice;
  onChange: (next: CordChoice) => void;
  catalog?: Catalog;
}

const MEASURE_STEPS = [
  'Lilitkan benang di pergelangan tangan, pas tidak terlalu ketat.',
  'Tandai titik benang bertemu.',
  'Ukur panjang benang sampai tanda dengan penggaris.',
];

export default function CordPicker({ value, onChange, catalog = getCatalog() }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="cord-heading" className="flex flex-col gap-3">
        <h2 id="cord-heading" className="font-serif text-2xl font-semibold text-ink">Pilih tali</h2>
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

      <section aria-labelledby="wrist-heading" className="flex flex-col gap-3">
        <h2 id="wrist-heading" className="font-serif text-2xl font-semibold text-ink">Ukuran pergelangan</h2>
        <div className="flex flex-wrap gap-2">
          {catalog.wristOptionsCm.map(cm => (
            <button
              key={cm}
              type="button"
              aria-pressed={value.wristCm === cm}
              onClick={() => onChange({ ...value, wristCm: cm })}
              className={`min-h-11 min-w-16 rounded-full border px-4 text-[15px] font-semibold ${
                value.wristCm === cm ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'
              }`}
            >
              {cm} cm
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="min-h-11 self-start text-sm text-accent underline"
        >
          cara ukur pakai benang
        </button>
      </section>

      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="measure-heading"
            className="w-full max-w-[480px] rounded-t-3xl bg-white p-5"
          >
            <h2 id="measure-heading" className="mb-3 font-serif text-2xl font-semibold text-ink">
              Cara ukur pakai benang
            </h2>
            <ol className="mb-4 flex list-decimal flex-col gap-2 pl-5 text-ink">
              {MEASURE_STEPS.map(step => <li key={step}>{step}</li>)}
            </ol>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
