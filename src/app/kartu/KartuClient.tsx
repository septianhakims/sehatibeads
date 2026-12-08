'use client';

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import CardPreview from '@/components/CardPreview';
import PhotoCropper from '@/components/PhotoCropper';
import type { Crop } from '@/components/PhotoCropper';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';
import type { CardChoice } from '@/builder/reducer';
import { PHOTO_ACCEPT, PHOTO_TYPE_ERROR, acceptImageType, compressImage } from '@/card/image';
import { VIDEO_SRC } from '../kemas/KemasClient';

// Video kemas (/kemas) ditunda dulu atas keputusan pemilik. Ubah ke true untuk menyalakan lagi.
const PACKING_VIDEO_ENABLED = false;

const MAX_TEXT = 24;
const FRESH_CROP: Crop = { x: 0, y: 0, zoom: 1 };
const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-5 text-[15px] font-semibold ${on ? 'border-accent bg-soft text-ink' : 'border-ink/20 text-ink'}`;
const outline = 'flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-ink/30 px-6 text-[15px] font-semibold text-ink focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent';

export default function KartuClient() {
  const router = useRouter();
  const ready = useRequireStrands();
  const strands = useBuilder(s => s.strands);
  const card = useBuilder(s => s.card);
  const dispatch = useBuilder(s => s.dispatch);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (!ready) return null;
  const setCard = (next: CardChoice) => dispatch({ type: 'setCard', card: next });
  const foto = card.kind === 'foto';
  const hasPhoto = !!card.photoUrl;

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!acceptImageType(file.type)) { setError(PHOTO_TYPE_ERROR); return; }
    setError(undefined);
    setBusy(true);
    try {
      const url = URL.createObjectURL(await compressImage(file));
      const prev = useBuilder.getState().card;
      if (prev.photoUrl?.startsWith('blob:')) URL.revokeObjectURL(prev.photoUrl);
      setCard({ ...prev, kind: 'foto', photoUrl: url, crop: FRESH_CROP });
    } catch {
      setError('Foto gagal diproses, coba foto lain');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      {/* Spec 7.7: video kemas dimuat lebih dulu selagi customer di langkah kartu. */}
      {PACKING_VIDEO_ENABLED && <video src={VIDEO_SRC} preload="auto" muted playsInline hidden aria-hidden="true" />}
      <div className="flex flex-col gap-5">
        <h1 className="font-serif text-3xl font-semibold text-ink">Kartu kemasan</h1>
        <div className="flex justify-center gap-2">
          <button type="button" aria-pressed={!foto} onClick={() => setCard({ ...card, kind: 'biasa' })} className={chip(!foto)}>Kartu biasa</button>
          <button type="button" aria-pressed={foto} onClick={() => setCard({ ...card, kind: 'foto' })} className={chip(foto)}>Kartu foto</button>
        </div>

        {foto && (
          <div className="flex flex-col gap-3">
            {hasPhoto && (
              <PhotoCropper photoUrl={card.photoUrl!} crop={card.crop ?? FRESH_CROP} onChange={crop => setCard({ ...card, crop })} />
            )}
            <label className={outline}>
              {hasPhoto ? 'Ganti foto' : 'Unggah foto'}
              <input type="file" accept={PHOTO_ACCEPT} onChange={onFile} disabled={busy} className="sr-only" />
            </label>
            {busy && <p role="status" className="text-center text-sm text-ink/70">Memproses foto…</p>}
            {error && <p role="alert" className="text-center text-sm text-ink">{error}</p>}
          </div>
        )}

        {/* Kartu biasa adalah desain bawaan tanpa tulisan custom. */}
        {foto && (
          <div className="flex flex-col gap-1">
            <label htmlFor="card-text" className="text-sm font-semibold text-ink">Tulisan di kartu</label>
            <input
              id="card-text"
              aria-describedby="card-text-hint"
              type="text"
              maxLength={MAX_TEXT}
              value={card.text ?? ''}
              placeholder="Contoh: Raka & Nara"
              onChange={e => setCard({ ...card, text: e.target.value.slice(0, MAX_TEXT) || undefined })}
              className="min-h-12 rounded-2xl border border-ink/20 px-4 text-base"
            />
            <span id="card-text-hint" className="text-xs text-ink/60">Opsional, maksimal {MAX_TEXT} karakter</span>
          </div>
        )}

        <CardPreview strands={strands} card={card} />
        <p className="text-center text-sm text-ink/70">Gelang langsung tampil tergantung di kartu, persis seperti yang akan diterima.</p>

        <button
          type="button"
          disabled={foto && !hasPhoto}
          onClick={() => router.push(PACKING_VIDEO_ENABLED ? '/kemas' : '/siap')}
          className="min-h-12 w-full rounded-full bg-ink px-6 text-[15px] font-semibold tracking-wide text-white disabled:opacity-40"
        >
          Selesai
        </button>
      </div>
    </Shell>
  );
}
