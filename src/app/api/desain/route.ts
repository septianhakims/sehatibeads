import { getCatalog } from '@/catalog';
import { decodeDesign } from '@/order/share';
import { isKode } from '@/order/shortLink';
import { saveDesign, StoreError } from '@/order/store';

// Dipanggil halaman /siap: simpan kode desain, balas id untuk link pendek /d/<id>.
// Gagal apa pun = halaman tetap memakai link panjang /desain#…, jadi pesanan tidak pernah terhambat.
export async function POST(request: Request) {
  let kode: unknown;
  try {
    kode = ((await request.json()) as { kode?: unknown } | null)?.kode;
  } catch {
    kode = undefined;
  }
  // Hanya desain yang benar-benar bisa dibaca halaman admin yang disimpan.
  if (!isKode(kode) || !decodeDesign(kode, getCatalog()).ok) {
    return Response.json({ error: 'Desain tidak valid.' }, { status: 400 });
  }
  try {
    return Response.json({ id: await saveDesign(kode) });
  } catch (e) {
    const kind = e instanceof StoreError ? e.kind : 'gagal';
    if (kind !== 'belum-diatur') console.error('[api/desain]', e);
    const status = kind === 'belum-diatur' ? 503 : kind === 'bentrok' ? 409 : 502;
    return Response.json({ error: 'Link pendek belum bisa dibuat.' }, { status });
  }
}
