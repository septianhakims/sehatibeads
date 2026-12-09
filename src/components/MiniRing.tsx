import { findBead } from '@/catalog';
import type { Catalog } from '@/catalog';

// Jumlah slot contoh di gelang mini.
export const MINI_RING_COUNT = 24;
const CORD = '#CDBFC3';
// Dibulatkan 2 desimal: selisih float sangat kecil antara server dan browser bikin hydration mismatch.
const px = (n: number) => Math.round(n * 100) / 100;

// Gelang mini untuk contoh pola dan model: arah dan titik awalnya sama dengan cincin editor (sambungan di bawah).
// Slot tali kosong digambar sebagai bagian dari garis tali, bukan bulatan manik.
export default function MiniRing({ catalog, beadIds }: { catalog: Catalog; beadIds: string[] }) {
  const isTali = (id: string) => findBead(catalog, id).category === 'tali';
  const hasTali = beadIds.some(isTali);
  return (
    <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" className="shrink-0">
      {hasTali && <circle cx={20} cy={20} r={15} fill="none" stroke={CORD} strokeWidth={1.2} />}
      {beadIds.map((id, i) => {
        const a = Math.PI / 2 - (2 * Math.PI * (i + 0.5)) / beadIds.length;
        const tali = isTali(id);
        return (
          <circle
            key={i}
            data-bead={id}
            cx={px(20 + 15 * Math.cos(a))}
            cy={px(20 + 15 * Math.sin(a))}
            r={tali ? 0.6 : 2.6}
            fill={tali ? CORD : findBead(catalog, id).tone}
            stroke={tali ? 'none' : 'rgba(74,58,62,.25)'}
            strokeWidth={0.6}
          />
        );
      })}
    </svg>
  );
}
