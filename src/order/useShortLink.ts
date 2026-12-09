'use client';

import { useEffect, useState } from 'react';
import { isShortId } from './shortLink';

// Minta link pendek /d/<id> untuk kode desain ini. null selama belum ada (atau gagal),
// dan pemanggil memakai link panjang /desain#… sebagai cadangan.
export function useShortLink(kode: string | null): string | null {
  const [saved, setSaved] = useState<{ kode: string; url: string } | null>(null);

  useEffect(() => {
    if (!kode) return;
    const ctrl = new AbortController();
    fetch('/api/desain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kode }),
      signal: ctrl.signal,
    })
      .then(res => (res.ok ? res.json() : null))
      .then((data: { id?: unknown } | null) => {
        if (isShortId(data?.id)) setSaved({ kode, url: `${window.location.origin}/d/${data.id}` });
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [kode]);

  return saved?.kode === kode ? saved.url : null;
}
