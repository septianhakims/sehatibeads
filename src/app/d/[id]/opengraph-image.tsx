import { ImageResponse } from 'next/og';
import { findBead, getCatalog, isTali } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import { filledLengthMm } from '@/bracelet/length';
import { layoutRing } from '@/bracelet/layout';
import { decodeDesign } from '@/order/share';
import { beadCount, strandLine } from '@/order/whatsapp';
import { kodeFor } from './kode';

// Gambar pratinjau link /d/<id> di chat WhatsApp: gelangnya digambar dari warna manik
// (gambar manik webp tidak didukung pembuat gambar ini), plus ringkasan pesanan.
export const alt = 'Pratinjau gelang manik dari Sehati Beads';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const INK = '#4a3a3e';
const ACCENT_DEEP = '#b04a6c';
const SOFT = '#fff9fa';

// Liontin berbentuk digambar sebagai path SVG (viewBox 24). Hiasan lain: bulat, huruf: kotak.
const SHAPES: Record<string, string> = {
  hati: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.9 4.5 6.6 4.5c2.2 0 3.9 1.3 5.4 3.2 1.5-1.9 3.2-3.2 5.4-3.2 3.7 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z',
  bintang: 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z',
};

function Ring({ strand, catalog, box }: { strand: Strand; catalog: Catalog; box: number }) {
  const total = filledLengthMm(strand, catalog);
  // Rumus ukuran sama dengan BraceletView: manik terlebar menyentuh tepi kotak.
  const wMax = strand.items.reduce((m, it) => Math.max(m, findBead(catalog, it.beadId).widthMm), 0);
  const k = total > 0 ? (2 * Math.PI * wMax) / total : 0;
  const maxSize = (k * box) / 2 / (1 + k / 2);
  const radius = box / 2 - maxSize / 2;
  const half = box / 2;
  const cord = catalog.cords.find(c => c.id === strand.cordId)?.swatch ?? '#EDEDED';
  const cordWidth = Math.max(3, maxSize * 0.12);

  return (
    <div style={{ display: 'flex', position: 'relative', width: box, height: box }}>
      <div
        style={{
          position: 'absolute', left: half - radius - cordWidth / 2, top: half - radius - cordWidth / 2,
          width: (radius + cordWidth / 2) * 2, height: (radius + cordWidth / 2) * 2,
          borderRadius: '50%', border: `${cordWidth}px solid ${cord}`,
        }}
      />
      {layoutRing(strand, catalog, radius).map(p => {
        const bead = findBead(catalog, p.beadId);
        if (isTali(bead)) return null;
        const s = p.sizePx * 0.94;
        const left = half + p.x - s / 2;
        const top = half + p.y - s / 2;
        const shape = SHAPES[bead.id];
        if (shape) {
          return (
            <svg key={p.uid} width={s} height={s} viewBox="0 0 24 24" style={{ position: 'absolute', left, top }}>
              <path d={shape} fill={bead.tone} stroke="rgba(74,58,62,0.25)" strokeWidth={0.6} strokeLinejoin="round" />
            </svg>
          );
        }
        return (
          <div
            key={p.uid}
            style={{
              position: 'absolute', left, top, width: s, height: s,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: bead.category === 'huruf' ? s * 0.2 : '50%',
              backgroundImage: `radial-gradient(circle at 35% 30%, #ffffff 0%, ${bead.tone} 55%)`,
              border: '1px solid rgba(74,58,62,0.18)',
              color: INK, fontSize: s * 0.55, fontWeight: 700,
            }}
          >
            {bead.letter ?? ''}
          </div>
        );
      })}
    </div>
  );
}

async function strandsFor(id: string): Promise<Strand[]> {
  try {
    const kode = await kodeFor(id);
    const result = kode === null ? null : decodeDesign(kode, getCatalog());
    return result?.ok ? result.design.strands : [];
  } catch {
    return []; // database belum diatur atau tidak bisa dihubungi: tetap kirim gambar merek
  }
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalog = getCatalog();
  const strands = await strandsFor(id);
  const couple = strands.length > 1;
  const box = couple ? 330 : 520;

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: SOFT, alignItems: 'center', padding: '0 64px', gap: 56 }}>
        {strands.length > 0 && (
          <div style={{ display: 'flex', gap: 24 }}>
            {strands.map((s, i) => <Ring key={i} strand={s} catalog={catalog} box={box} />)}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 18, color: INK }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: ACCENT_DEEP }}>Sehati Beads</div>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.1 }}>
            {strands.length === 0 ? 'Desain gelang' : couple ? 'Desain gelang couple' : 'Desain gelang'}
          </div>
          {strands.map((s, i) => (
            <div key={i} style={{ fontSize: 28, opacity: 0.75 }}>
              {`${couple ? `Gelang ${i + 1}: ` : ''}${strandLine(s, catalog)} · ${beadCount(s, catalog)} manik`}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
