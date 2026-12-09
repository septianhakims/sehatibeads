'use client';

import { useId, useState } from 'react';
import { formatCm, getCatalog, parseWristCm, snapWristCm, wristRangeText } from '@/catalog';
import type { Catalog } from '@/catalog';

interface Props {
  value: number | undefined;
  onChange: (wristCm: number) => void;
  catalog?: Catalog;
}

const MEASURE_STEPS = [
  'Lilitkan benang di pergelangan tangan, pas tidak terlalu ketat.',
  'Tandai titik benang bertemu.',
  'Ukur panjang benang sampai tanda dengan penggaris.',
];

const chipCls = (on: boolean) =>
  `min-h-11 min-w-16 rounded-full border px-4 text-[15px] font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'}`;

// Pilihan ukuran pergelangan: chip cepat, "Ukuran lain" bebas ketik, dan lembar cara ukur.
export default function WristPicker({ value, onChange, catalog = getCatalog() }: Props) {
  const id = useId();
  const [sheetOpen, setSheetOpen] = useState(false);
  // "Ukuran lain": terbuka sejak awal bila ukuran sekarang bukan salah satu chip.
  const isPreset = value === undefined || catalog.wristOptionsCm.includes(value);
  const [custom, setCustom] = useState(!isPreset);
  const [text, setText] = useState(isPreset || value === undefined ? '' : formatCm(value));
  const [error, setError] = useState<string>();

  // Nilai sah di dalam rentang langsung dipakai (dibulatkan ke step); di luar rentang hanya memberi galat.
  const typed = (raw: string) => {
    setText(raw);
    const cm = parseWristCm(raw);
    const snapped = cm === null ? null : snapWristCm(cm, catalog);
    if (snapped === null) return;
    setError(undefined);
    if (snapped !== value) onChange(snapped);
  };
  const blurred = () => {
    const cm = parseWristCm(text);
    const snapped = cm === null ? null : snapWristCm(cm, catalog);
    if (snapped === null) setError(wristRangeText(catalog));
    else setText(formatCm(snapped));
  };
  const wristHeading = `${id}-wrist`;
  const measureHeading = `${id}-measure`;
  const inputId = `${id}-lain`;
  const errorId = `${id}-galat`;

  return (
    <>
      <section aria-labelledby={wristHeading} className="flex flex-col gap-3">
        <h2 id={wristHeading} className="font-serif text-2xl font-semibold text-ink">Ukuran pergelangan</h2>
        <div className="flex flex-wrap gap-2">
          {catalog.wristOptionsCm.map(cm => (
            <button
              key={cm}
              type="button"
              aria-pressed={!custom && value === cm}
              onClick={() => { setCustom(false); setText(''); setError(undefined); onChange(cm); }}
              className={chipCls(!custom && value === cm)}
            >
              {formatCm(cm)} cm
            </button>
          ))}
          <button
            type="button"
            aria-pressed={custom}
            onClick={() => {
              if (!custom && value !== undefined) setText(formatCm(value));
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
          className="min-h-11 self-start text-sm text-accent-deep underline"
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
    </>
  );
}
