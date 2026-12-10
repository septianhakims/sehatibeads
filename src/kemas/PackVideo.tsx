'use client';

import { useEffect, useRef, useState } from 'react';
import KartuBiasaPreview from '@/components/KartuBiasaPreview';
import { KARTU_BIASA } from '@/card/config';
import type { Catalog, Strand } from '@/catalog';
import { PACK_VIDEO as V, cardTopAt } from './video';

// Warna dasar gambar kartu biasa (public/kartu/kartu-biasa.webp), untuk mengisi kartu seukuran kartu putih di video.
const CARD_PINK = '#FFDDE9';
// Jari-jari luar cincin lubang di gambar kartu (39,5 px dari lebar 720), sedikit dilebihkan.
const HOLE_R = 0.06 * V.tag.width;
const CARD_H = V.tag.width * KARTU_BIASA.aspect;
// Geser gambar kartu supaya lubangnya tepat di lubang kartu putih (tempat tali masuk).
const CARD_OFFSET = V.tag.holeY - KARTU_BIASA.holeY * CARD_H;

interface Props {
  strands: Strand[];
  catalog: Catalog;
  /** Video selesai diputar. */
  onDone?: () => void;
  /** Video tidak bisa dimuat atau diputar otomatis: animasi dilewati. */
  onUnsupported?: () => void;
}

// Spec 7.7: video kemas dengan kartu biasa berisi gelang customer.
// - Panggung seukuran video (768 x 1344) diskalakan ke lebar kotak, supaya posisi kartu memakai piksel video.
// - Kartu digambar dengan mix-blend multiply di atas kartu putih video: warnanya utuh di atas putih, sedangkan
//   yang ada di depannya (tangan maid, tali, zip, kilap plastik pouch) tetap terlihat tanpa masker per frame.
//   Video dan kartu harus satu grup (transform membuat grup terisolasi), jadi keduanya di dalam panggung.
// - Gambar kartu dipotong di dalam garis tepinya (garis potong, takik V, lengkung sudut) dan cincin lubangnya
//   ditutup, jadi tampak seperti kartu cetak dengan lubang asli dari video. Gelangnya tidak ikut terpotong.
export function PackVideo({ strands, catalog, onDone, onUnsupported }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const unsupported = useRef(onUnsupported);
  useEffect(() => { unsupported.current = onUnsupported; }, [onUnsupported]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => setScale(box.clientWidth / V.width);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // Kartu mengikuti frame video yang sedang tampil; video diputar sendiri (tanpa suara).
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const apply = (t: number) => {
      if (cardRef.current) cardRef.current.style.top = `${cardTopAt(t)}px`;
    };
    let handle = 0;
    const useRvfc = typeof v.requestVideoFrameCallback === 'function';
    const onFrame = (_now: number, meta: VideoFrameCallbackMetadata) => {
      apply(meta.mediaTime);
      handle = v.requestVideoFrameCallback(onFrame);
    };
    const onRaf = () => {
      apply(v.currentTime);
      handle = requestAnimationFrame(onRaf);
    };
    if (useRvfc) handle = v.requestVideoFrameCallback(onFrame);
    else handle = requestAnimationFrame(onRaf);
    // Halaman yang tampil lagi (Next 16 menyimpan halaman yang ditinggal) memutar video dari awal, bukan melanjutkan.
    v.currentTime = 0;
    // AbortError = play() diputus pause() (mis. efek dijalankan ulang), bukan tanda browser menolak.
    Promise.resolve(v.play()).catch((e: unknown) => {
      if (!(e instanceof DOMException && e.name === 'AbortError')) unsupported.current?.();
    });
    return () => {
      if (useRvfc) v.cancelVideoFrameCallback(handle);
      else cancelAnimationFrame(handle);
      v.pause();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="relative overflow-hidden rounded-3xl bg-[#F3D9D6]"
      style={{ width: `min(100%, calc(66svh * ${V.width} / ${V.height}))`, aspectRatio: `${V.width} / ${V.height}` }}
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: V.width, height: V.height, transform: `scale(${scale})`, visibility: scale ? 'visible' : 'hidden' }}
      >
        <video
          ref={videoRef}
          src={V.src}
          poster={V.poster}
          width={V.width}
          height={V.height}
          muted
          playsInline
          preload="auto"
          onEnded={onDone}
          onError={onUnsupported}
          className="absolute inset-0 h-full w-full"
        />
        <div
          ref={cardRef}
          className="absolute overflow-hidden mix-blend-multiply"
          style={{ left: V.tag.left, top: V.top[0], width: V.tag.width, height: V.tag.height, borderRadius: V.tag.radius, background: CARD_PINK }}
        >
          <div className="absolute left-0 [&>div>img:first-child]:[clip-path:inset(1%_4.2%_1.5%_4.2%)]" style={{ top: CARD_OFFSET }}>
            <KartuBiasaPreview strands={strands} catalog={catalog} width={V.tag.width} />
            <div
              className="absolute rounded-full"
              style={{ left: V.tag.width / 2 - HOLE_R, top: KARTU_BIASA.holeY * CARD_H - HOLE_R, width: 2 * HOLE_R, height: 2 * HOLE_R, background: CARD_PINK }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
