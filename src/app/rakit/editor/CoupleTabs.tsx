'use client';

import { useBuilder } from '@/builder/store';

const tabCls = (on: boolean) =>
  `min-h-11 flex-1 rounded-full border px-4 text-[15px] font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'} aria-disabled:opacity-40`;

export const TAB_IDS = ['tab-gelang-1', 'tab-gelang-2'] as const;
export const PANEL_ID = 'panel-gelang';

// Tab Gelang 1/2 untuk mode couple; gelang 2 dibuat lewat "Buat pasangannya".
export default function CoupleTabs() {
  const dispatch = useBuilder(s => s.dispatch);
  const active = useBuilder(s => s.active);
  const hasPartner = useBuilder(s => s.strands.length > 1);
  return (
    <div className="flex flex-col gap-2">
      <div role="tablist" aria-label="Gelang" className="flex gap-2">
        {([0, 1] as const).map(i => (
          <button
            key={i}
            id={TAB_IDS[i]}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls={PANEL_ID}
            aria-disabled={i === 1 && !hasPartner}
            onClick={() => dispatch({ type: 'setActive', index: i })}
            className={tabCls(active === i)}
          >
            Gelang {i + 1}
          </button>
        ))}
      </div>
      {!hasPartner && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'makePartner' })}
          className="min-h-11 rounded-full border border-accent bg-soft px-4 text-[15px] font-semibold text-ink"
        >
          Buat pasangannya
        </button>
      )}
    </div>
  );
}
