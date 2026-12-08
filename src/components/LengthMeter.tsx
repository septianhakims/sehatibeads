import type { LengthState } from '@/bracelet/length';

// mm -> teks cm dengan koma desimal; bilangan bulat tanpa ",0".
function cm(mm: number, fixed: boolean): string {
  const v = Math.round(mm) / 10;
  const text = fixed || !Number.isInteger(v) ? v.toFixed(1) : String(v);
  return text.replace('.', ',');
}

const TONE: Record<LengthState, string> = {
  kurang: 'bg-ink/5 text-ink/70',
  pas: 'bg-emerald-50 text-emerald-800',
  lebih: 'bg-rose-50 text-rose-800',
};

export default function LengthMeter({ filledMm, targetMm, state }: { filledMm: number; targetMm: number; state: LengthState }) {
  return (
    <p className="flex items-center justify-center gap-2 text-sm text-ink">
      <span>terisi {cm(filledMm, true)} / {cm(targetMm, false)} cm</span>
      <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${TONE[state]}`}>{state}</span>
    </p>
  );
}
