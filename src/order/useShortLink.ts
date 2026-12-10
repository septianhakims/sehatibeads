'use client';

import { useEffect, useState } from 'react';
import { isShortId } from './shortLink';

export type ShortLinkStatus = 'menunggu' | 'siap' | 'gagal';
export interface ShortLink { status: ShortLinkStatus; url: string | null; id: string | null }

// Paling lama menunggu link pendek sebelum tombol memakai link panjang /desain#… sebagai cadangan.
export const SHORT_LINK_TIMEOUT_MS = 4000;

// Minta link pendek /d/<id> untuk kode desain ini.
// menunggu: belum ada jawaban. siap: url berisi link pendek. gagal: error atau lewat batas waktu (url null).
// Jawaban yang datang setelah batas waktu tetap dipakai, kalau tombolnya belum sempat ditap.
export function useShortLink(kode: string | null, timeoutMs = SHORT_LINK_TIMEOUT_MS): ShortLink {
  const [result, setResult] = useState<({ kode: string } & ShortLink) | null>(null);

  useEffect(() => {
    if (!kode) return;
    const ctrl = new AbortController();
    let done = false;
    const fail = () => {
      if (!done) setResult({ kode, status: 'gagal', url: null, id: null });
    };
    const timer = setTimeout(fail, timeoutMs);
    fetch('/api/desain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kode }),
      signal: ctrl.signal,
    })
      .then(res => (res.ok ? res.json() : null))
      .then((data: { id?: unknown } | null) => {
        if (isShortId(data?.id)) {
          done = true;
          setResult({ kode, status: 'siap', url: `${window.location.origin}/d/${data.id}`, id: data.id });
        } else {
          fail();
        }
      })
      .catch(() => {
        if (!ctrl.signal.aborted) fail();
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [kode, timeoutMs]);

  return result?.kode === kode ? { status: result.status, url: result.url, id: result.id } : { status: 'menunggu', url: null, id: null };
}
