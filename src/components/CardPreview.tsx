'use client';

import { useState } from 'react';
import { getCatalog } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import type { CardChoice } from '@/builder/reducer';
import { CARD, CARD_LAYOUT as L } from '@/card/config';
import { photoStyle } from '@/card/crop';
import BraceletView from './BraceletView';
import KartuBiasaPreview from './KartuBiasaPreview';
import { useNaturalSize } from './PhotoCropper';

interface Props {
  strands: Strand[];
  card: CardChoice;
  catalog?: Catalog;
  scale?: number; // piksel per mm
}

export default function CardPreview({ strands, card, catalog = getCatalog(), scale = 4 }: Props) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const nat = useNaturalSize(card.photoUrl);
  const mm = (v: number) => v * scale;
  const width = mm(CARD.widthMm);
  const couple = strands.length > 1;
  const ring = Math.round(width * (couple ? L.coupleRingWidthRatio : L.ringWidthRatio));
  const ringTop = mm(CARD.heightMm * L.ringTopRatio);
  const photoTop = mm(CARD.heightMm * L.photoTopRatio);
  const holeCx = width / 2;
  const holeCy = mm(CARD.holeTopMm + L.holeHeightMm / 2);
  const photoD = mm(CARD.photoDiameterMm);
  const crop = card.crop ?? { x: 0, y: 0, zoom: 1 };
  const broken = !!card.photoUrl && failedUrl === card.photoUrl; // hanya bila foto gagal dimuat
  const ringBottom = ringTop + ring; // semua gelang sama ukuran dan sejajar
  const textTop = Math.min(ringBottom + mm(L.captionGapMm), mm(CARD.heightMm - L.captionHeightMm));
  const overlap = couple ? ring * L.coupleOverlapRatio : 0;
  const ringLeft = (i: number) => (couple ? (i === 0 ? holeCx - ring + overlap : holeCx - overlap) : (width - ring) / 2);

  // Kartu biasa memakai desain bawaan Sehati Beads (gelang dililit di takik samping, tanpa tulisan custom).
  if (card.kind === 'biasa') return <KartuBiasaPreview strands={strands} catalog={catalog} />;

  // Kartu foto: tata letak sementara sampai desain kartu custom dari pemilik ada.
  return (
    <div
      role="img"
      aria-label="Pratinjau kartu"
      className="relative mx-auto overflow-hidden rounded-sm border border-[#EADFD6] bg-[#FBF7F2] shadow-[0_4px_10px_rgba(80,40,55,.12)]"
      style={{ width, height: mm(CARD.heightMm) }}
    >
      <div
        className="absolute rounded-full border border-[#E2D4C8] bg-white"
        style={{ width: mm(L.holeWidthMm), height: mm(L.holeHeightMm), top: mm(CARD.holeTopMm), left: '50%', transform: 'translateX(-50%)' }}
      />
      <div
        className="absolute flex items-center justify-center overflow-hidden rounded-full bg-soft"
        style={{ width: photoD, height: photoD, top: photoTop, left: (width - photoD) / 2 }}
      >
        {!card.photoUrl ? (
          <span className="px-4 text-center text-xs text-ink/60">Unggah fotomu</span>
        ) : broken ? (
          <span className="px-4 text-center text-xs text-ink/60">Foto perlu diunggah ulang</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- blob URL lokal; next/image tidak cocok
          <img
            src={card.photoUrl}
            alt=""
            draggable={false}
            onLoad={nat.onLoad}
            onError={() => setFailedUrl(card.photoUrl)}
            className="object-cover"
            style={photoStyle(crop, nat.w, nat.h, photoD)}
          />
        )}
      </div>
      {card.text && (
        <p
          className="absolute inset-x-2 text-center font-serif text-lg italic leading-tight text-ink"
          style={{ top: textTop }}
        >
          {card.text}
        </p>
      )}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0" width={width} height={mm(CARD.heightMm)} data-testid="hang-cord">
        {strands.map((_, i) => (
          <line key={i} x1={holeCx} y1={holeCy} x2={ringLeft(i) + ring / 2} y2={ringTop} stroke="#EE8DB0" strokeWidth={1} />
        ))}
      </svg>
      {strands.map((strand, i) => (
        <div key={i} data-testid="ring" className="absolute" style={{ top: ringTop, left: ringLeft(i) }}>
          <BraceletView strand={strand} catalog={catalog} size={ring} />
        </div>
      ))}
    </div>
  );
}
