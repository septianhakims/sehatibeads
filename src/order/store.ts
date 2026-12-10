import { shortId } from './shortLink';

// Penyimpanan kode desain untuk link pendek: satu tabel Supabase lewat REST (PostgREST), tanpa SDK.
// Tabel:  create table public.desain (id text primary key, kode text not null, dibuat timestamptz not null default now());
//         alter table public.desain enable row level security;   -- tanpa policy: hanya kunci rahasia server yang bisa baca/tulis
//         grant select, insert on table public.desain to service_role;   -- project Supabase baru tidak memberi izin otomatis
// SUPABASE_URL = Project URL saja (https://<ref>.supabase.co), bukan "API URL" yang berakhiran /rest/v1.
// Kunci rahasia hanya dibaca di server (tidak berawalan NEXT_PUBLIC_), jadi tidak pernah ikut ke browser.

export type StoreErrorKind = 'belum-diatur' | 'gagal' | 'bentrok';

export class StoreError extends Error {
  readonly kind: StoreErrorKind;
  constructor(kind: StoreErrorKind, message: string) {
    super(message);
    this.name = 'StoreError';
    this.kind = kind;
  }
}

interface Config { url: string; key: string }

// Integrasi Supabase di Vercel mengisi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY (kunci lama, JWT)
// atau SUPABASE_SECRET_KEY (kunci baru sb_secret_…). Keduanya diterima.
function config(): Config {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new StoreError('belum-diatur', 'Supabase belum diatur (SUPABASE_URL dan kunci rahasia).');
  return { url: url.replace(/\/+$/, ''), key };
}

// Kunci baru (sb_secret_…) bukan JWT: hanya boleh di header apikey. Kunci lama juga dikirim sebagai Bearer.
function headers({ key }: Config, extra: Record<string, string> = {}): Record<string, string> {
  return { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), ...extra };
}

async function request(cfg: Config, path: string, init: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${cfg.url}/rest/v1/${path}`, init);
  } catch (e) {
    throw new StoreError('gagal', `Supabase tidak bisa dihubungi: ${(e as Error).message}`);
  }
  if (!res.ok) throw new StoreError('gagal', `Supabase menolak (${res.status}): ${await res.text().catch(() => '')}`);
  return res;
}

async function readKode(cfg: Config, id: string): Promise<string | null> {
  const res = await request(cfg, `desain?id=eq.${id}&select=kode`, { headers: headers(cfg) });
  const rows = (await res.json()) as { kode: string }[];
  return rows[0]?.kode ?? null;
}

// Simpan kode (kalau belum ada). Desain baru selesai dalam satu request: Supabase membalas baris yang baru disimpan.
// Balasan kosong = id sudah ada, jadi baca balik: id yang sama untuk desain lain berarti bentrok,
// dan pemanggil kembali ke link panjang.
export async function saveDesign(kode: string): Promise<string> {
  const cfg = config();
  const id = await shortId(kode);
  const res = await request(cfg, 'desain', {
    method: 'POST',
    headers: headers(cfg, { 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=representation' }),
    body: JSON.stringify({ id, kode }),
  });
  const inserted = (await res.json().catch(() => [])) as { kode?: string }[];
  if (Array.isArray(inserted) && inserted[0]?.kode === kode) return id;
  const stored = await readKode(cfg, id);
  if (stored !== kode) throw new StoreError('bentrok', `id ${id} sudah dipakai desain lain`);
  return id;
}

// id harus sudah dicek isShortId oleh pemanggil (masuk ke query string).
export async function loadKode(id: string): Promise<string | null> {
  return readKode(config(), id);
}
