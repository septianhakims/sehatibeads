import { findBead } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { KARTU_BIASA as K } from '@/card/config';
import { drapeFront } from '@/card/drape';

const SHADOW = 'drop-shadow(0 1px 1.5px rgba(120,60,80,.3))';
// Dibulatkan 2 desimal supaya render server dan browser sama (hindari hydration mismatch).
const px = (n: number) => Math.round(n * 100) / 100;

interface Props { strands: Strand[]; catalog: Catalog; width?: number; }

// Kartu biasa: separuh depan tiap gelang menggantung di antara dua takik samping.
// Couple: dua gelang di takik yang sama, satu sedikit di atas dan satu sedikit di bawah ujung V.
export default function KartuBiasaPreview({ strands, catalog, width = K.previewWidthPx }: Props) {
  const height = width * K.aspect;
  const pxPerMm = width / K.widthMm;
  const chordMm = (K.notchRight.x - K.notchLeft.x) * K.widthMm;
  // Jarak dua gelang couple di takik: setengah manik dasar terbesar (charm boleh saling tumpang).
  const maxBase = Math.max(0, ...strands.flatMap(s => s.items.map(it => findBead(catalog, it.beadId)).filter(b => b.layer === 'dasar').map(b => b.widthMm)));
  const spread = strands.length > 1 ? maxBase / 2 + 0.3 : 0; // mm dari ujung V

  return (
    <div role="img" aria-label="Pratinjau kartu" className="relative mx-auto" style={{ width: px(width), height: px(height) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar kartu statis dengan ukuran tampil pasti */}
      <img src={K.image} alt="" width={px(width)} height={px(height)} draggable={false} className="absolute inset-0 h-full w-full" />
      {strands.map((strand, si) => {
        const dy = strands.length > 1 ? (si === 0 ? -spread : spread) : 0;
        const dx = Math.abs(dy) * K.notchSlope;
        const { beads } = drapeFront(strand, catalog, chordMm + 2 * dx, K.minSagMm);
        const left = (K.notchLeft.x * K.widthMm - dx) * pxPerMm;
        const top = K.notchLeft.y * height + dy * pxPerMm;
        return (
          <div key={si} data-testid="draped-strand">
            {beads.map(b => {
              const size = px(b.size * pxPerMm);
              return (
                // eslint-disable-next-line @next/next/no-img-element -- manik SVG/PNG dengan ukuran piksel pasti
                <img
                  key={b.uid}
                  src={findBead(catalog, b.beadId).image}
                  alt=""
                  draggable={false}
                  className="absolute"
                  style={{
                    left: px(left + b.x * pxPerMm),
                    top: px(top + b.y * pxPerMm),
                    width: size,
                    height: size,
                    transform: `translate(-50%, -50%) rotate(${b.rotationDeg.toFixed(2)}deg)`,
                    filter: SHADOW,
                  }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
