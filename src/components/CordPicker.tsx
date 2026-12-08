'use client';

import { useId, useState } from 'react';
import { formatCm, getCatalog, parseWristCm, snapWristCm, wristRangeText } from '@/catalog';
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

const chipCls = (on: boolean) =>
  `min-h-11 min-w-16 rounded-full border px-4 text-[15px] font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'}`;

export default function CordPicker({ value, onChange, catalog = getCatalog() }: Props) {
  const id = useId();
  const [sheetOpen, setSheetOpen] = useState(false);
  // "Ukuran lain": terbuka sejak awal bila ukuran sekarang bukan salah satu chip.
  const isPreset = value.wristCm === undefined || catalog.wristOptionsCm.includes(value.wristCm);
  const [custom, setCustom] = useState(!isPreset);
  const [text, setText] = useState(isPreset || value.wristCm === undefined ? '' : formatCm(value.wristCm));
  const [error, setError] = useState<string>();

  // Nilai sah di dalam rentang langsung dipakai (dibulatkan ke step); di luar rentang hanya memberi galat.
  const typed = (raw: string) => {
    setText(raw);
    const cm = parseWristCm(raw);
    const snapped = cm === null ? null : snapWristCm(cm, catalog);
    if (snapped === null) return;
    setError(undefined);
    if (snapped !== value.wristCm) onChange({ ...value, wristCm: snapped });
  };
  const blurred = () => {
    const cm = parseWristCm(text);
    const snapped = cm === null ? null : snapWristCm(cm, catalog);
    if (snapped === null) setError(wristRangeText(catalog));
    else setText(formatCm(snapped));
  };
  const cordHeading = `${id}-cord`;
  const wristHeading = `${id}-wrist`;
  const measureHeading = `${id}-measure`;
  const inputId = `${id}-lain`;
  const errorId = `${id}-galat`;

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

      <section aria-labelledby={wristHeading} className="flex flex-col gap-3">
        <h2 id={wristHeading} className="font-serif text-2xl font-semibold text-ink">Ukuran pergelangan</h2>
        <div className="flex flex-wrap gap-2">
          {catalog.wristOptionsCm.map(cm => (
            <button
              key={cm}
              type="button"
              aria-pressed={!custom && value.wristCm === cm}
              onClick={() => { setCustom(false); setText(''); setError(undefined); onChange({ ...value, wristCm: cm }); }}
              className={chipCls(!custom && value.wristCm === cm)}
            >
              {formatCm(cm)} cm
            </button>
          ))}
          <button
            type="button"
            aria-pressed={custom}
            onClick={() => {
              if (!custom && value.wristCm !== undefined) setText(formatCm(value.wristCm));
              setCustom(true);
            }}
            className={chipCls(custom)}
          >
            Ukuran lain
          </button>
        </div>
        {custom && (
          <div className="flex flex-col gap-1">
            <label htmlFor={inputId} className="text-sm font-semibold text-ink">Ukuran pergelangan (cm)</label>
            <input
              id={inputId}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={text}
              placeholder={`${formatCm(catalog.wristRangeCm.min)}–${formatCm(catalog.wristRangeCm.max)}`}
              aria-invalid={error !== undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={e => typed(e.target.value)}
              onBlur={blurred}
              className="min-h-12 w-32 rounded-2xl border border-ink/20 px-4 text-base text-ink"
            />
            {error && <p id={errorId} role="alert" className="text-sm text-ink">{error}</p>}
          </div>
        )}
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
            aria-labelledby={measureHeading}
            className="w-full max-w-[480px] rounded-t-3xl bg-white p-5"
          >
            <h2 id={measureHeading} className="mb-3 font-serif text-2xl font-semibold text-ink">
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
