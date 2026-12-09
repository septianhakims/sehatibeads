'use client';

import { useSyncExternalStore } from 'react';
import DesainView from './DesainView';

// Desain ada di bagian # link (tidak pernah dikirim ke server); dibaca setelah hydrate.
const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
const readHash = () => window.location.hash.slice(1);

// Link rusak (% yang tidak lengkap) jadi kode kosong, dan DesainView menampilkan pesan link rusak.
function unescape(hash: string): string {
  try {
    return decodeURIComponent(hash);
  } catch {
    return '';
  }
}

// Link panjang /desain#<kode>: cadangan kalau link pendek /d/<id> gagal dibuat.
export default function DesainClient() {
  const hash = useSyncExternalStore(subscribe, readHash, () => null);
  if (hash === null) return null;
  return <DesainView kode={unescape(hash)} />;
}
