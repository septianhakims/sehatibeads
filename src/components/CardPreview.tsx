'use client';

import { useState } from 'react';
import { getCatalog } from '@/catalog';
import type { Catalog, Strand } from '@/catalog';
import type { CardChoice } from '@/builder/reducer';
import { CARD } from '@/card/config';
import BraceletView from './BraceletView';
import { StitchArt } from './StitchArt';

interface Props {
  strands: Strand[];
  card: CardChoice;
  catalog?: Catalog;
  scale?: number; // piksel per mm
}

const PHOTO_TOP_MM = CARD.holeTopMm + 22;
const RING_RATIO = 0.78;      // diameter gelang terhadap lebar kartu
const HOLE_W_MM = 5;
const HOLE_H_MM = 2.4;

export default function CardPreview({ strands, card, catalog = getCatalog(), scale = 4 }: Props) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const mm = (v: number) => v * scale;
  const width = mm(CARD.widthMm);
  const couple = strands.length > 1;
  const ring = Math.round(width * (couple ? 0.56 : RING_RATIO));
  const ringTop = mm(CARD.holeTopMm + HOLE_H_MM / 2) - ring * 0.04; // puncak cincin lewat lubang
  const photoD = mm(CARD.photoDiameterMm);
  const crop = card.crop ?? { x: 0, y: 0, zoom: 1 };
  const showPhoto = card.kind === 'foto';
  const broken = !card.photoUrl || failedUrl === card.photoUrl;
  const textTop = mm(PHOTO_TOP_MM + CARD.photoDiameterMm) + 6;
  const overlap = couple ? ring * 0.1 : 0;

  return (
    <div
      role="img"
      aria-label="Pratinjau kartu"
      className="relative mx-auto overflow-hidden rounded-sm border border-[#EADFD6] bg-[#FBF7F2] shadow-[0_4px_10px_rgba(80,40,55,.12)]"
      style={{ width, height: mm(CARD.heightMm) }}
    >
      <div
        className="absolute rounded-full border border-[#E2D4C8] bg-white"
        style={{ width: mm(HOLE_W_MM), height: mm(HOLE_H_MM), top: mm(CARD.holeTopMm), left: '50%', transform: 'translateX(-50%)' }}
      />
      <div
        className="absolute flex items-center justify-center overflow-hidden rounded-full bg-soft"
        style={{ width: photoD, height: photoD, top: mm(PHOTO_TOP_MM), left: (width - photoD) / 2 }}
      >
        {showPhoto ? (
          broken ? (
            <span className="px-4 text-center text-xs text-ink/60">Foto perlu diunggah ulang</span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- blob URL lokal; next/image tidak cocok
            <img
              src={card.photoUrl}
              alt=""
              draggable={false}
              onError={() => setFailedUrl(card.photoUrl)}
              className="h-full w-full object-cover"
              style={{ transform: `translate(${crop.x * 100}%, ${crop.y * 100}%) scale(${crop.zoom})` }}
            />
          )
        ) : (
          <StitchArt kind="bow" width={photoD * 0.6} />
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
      {strands.map((strand, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: ringTop,
            left: couple ? (i === 0 ? width / 2 - ring + overlap : width / 2 - overlap) : (width - ring) / 2,
          }}
        >
          <BraceletView strand={strand} catalog={catalog} size={ring} />
        </div>
      ))}
    </div>
  );
}
