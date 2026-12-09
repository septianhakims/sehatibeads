import { findBead, isTali } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { KARTU_BIASA as K } from '@/card/config';
import { coupleOffsets, drapeCurve, drapeFront } from '@/card/drape';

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
  const offsets = coupleOffsets(strands, catalog, K.notchSlope);

  return (
    <div role="img" aria-label="Pratinjau kartu" className="relative mx-auto" style={{ width: px(width), height: px(height) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- gambar kartu statis dengan ukuran tampil pasti */}
      <img src={K.image} alt="" width={px(width)} height={px(height)} draggable={false} className="absolute inset-0 h-full w-full" />
      {strands.map((strand, si) => {
        const { dx, dy } = offsets[si];
        const { beads } = drapeFront(strand, catalog, chordMm + 2 * dx, K.sagMm);
        const left = (K.notchLeft.x * K.widthMm - dx) * pxPerMm;
        const top = K.notchLeft.y * height + dy * pxPerMm;
        // Gelang bertali: talinya terlihat di sela manik, jadi digambar dari takik ke takik di bawah manik.
        const bertali = strand.items.some(it => isTali(findBead(catalog, it.beadId)));
        const cordColor = catalog.cords.find(c => c.id === strand.cordId)?.swatch ?? '#EDEDED';
        const cordPoints = bertali
          ? drapeCurve(chordMm + 2 * dx, K.sagMm).map(p => `${px(left + p.x * pxPerMm)},${px(top + p.y * pxPerMm)}`).join(' ')
          : '';
        return (
          <div key={si} data-testid="draped-strand">
            {bertali && (
              <svg data-testid="tali-kartu" aria-hidden="true" width={px(width)} height={px(height)} className="absolute inset-0">
                <polyline points={cordPoints} fill="none" stroke="rgba(74,58,62,.3)" strokeWidth={2.4} strokeLinejoin="round" />
                <polyline points={cordPoints} fill="none" stroke={cordColor} strokeWidth={1.4} strokeLinejoin="round" />
              </svg>
            )}
            {beads.filter(b => !isTali(findBead(catalog, b.beadId))).map(b => {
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
