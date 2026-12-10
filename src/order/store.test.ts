// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { shortId } from './shortLink';
import { loadKode, saveDesign, StoreError } from './store';

const KODE = '1!b!senar,16,pink:10.tali:20.hati.mutiara';
const URL_DB = 'https://abc.supabase.co';

// Supabase palsu di level fetch: satu tabel desain (id -> kode), seperti PostgREST.
let rows: Map<string, string>;
let calls: { url: string; init?: RequestInit }[];
const fakeFetch = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
  const url = String(input);
  calls.push({ url, init });
  if (init?.method === 'POST') {
    const { id, kode } = JSON.parse(String(init.body));
    const fresh = !rows.has(id);
    if (fresh) rows.set(id, kode);
    // Seperti PostgREST: return=representation membalas baris yang benar-benar baru disimpan, [] kalau duplikat diabaikan.
    const prefer = new Headers(init.headers).get('prefer') ?? '';
    if (prefer.includes('return=representation')) return Response.json(fresh ? [{ kode }] : [], { status: 201 });
    return new Response(null, { status: 201 });
  }
  const id = new URL(url).searchParams.get('id')?.replace(/^eq\./, '') ?? '';
  const kode = rows.get(id);
  return Response.json(kode === undefined ? [] : [{ kode }]);
});

beforeEach(() => {
  rows = new Map();
  calls = [];
  vi.stubGlobal('fetch', fakeFetch);
  vi.stubEnv('SUPABASE_URL', URL_DB);
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'eyJhbGciOi.rahasia.tanda');
  vi.stubEnv('SUPABASE_SECRET_KEY', '');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('saveDesign menyimpan kode dan mengembalikan id pendeknya', async () => {
  const id = await saveDesign(KODE);
  expect(id).toBe(await shortId(KODE));
  expect(rows.get(id)).toBe(KODE);
  const insert = calls.find(c => c.init?.method === 'POST')!;
  expect(insert.url).toBe(`${URL_DB}/rest/v1/desain`);
  const headers = new Headers(insert.init!.headers);
  expect(headers.get('apikey')).toBe('eyJhbGciOi.rahasia.tanda');
  expect(headers.get('authorization')).toBe('Bearer eyJhbGciOi.rahasia.tanda');
  expect(headers.get('prefer')).toContain('resolution=ignore-duplicates');
});

test('saveDesign desain baru cukup satu request ke Supabase', async () => {
  await saveDesign(KODE);
  expect(calls).toHaveLength(1);
  expect(new Headers(calls[0].init!.headers).get('prefer')).toContain('return=representation');
});

test('saveDesign untuk desain yang sudah ada memakai id yang sama', async () => {
  const a = await saveDesign(KODE);
  expect(await saveDesign(KODE)).toBe(a);
  expect(rows.size).toBe(1);
});

test('saveDesign menolak kalau id sudah dipakai desain lain', async () => {
  rows.set(await shortId(KODE), '1!b!senar,16,lilac');
  await expect(saveDesign(KODE)).rejects.toMatchObject({ kind: 'bentrok' });
});

test('kunci rahasia format baru (bukan JWT) hanya dikirim lewat header apikey', async () => {
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
  vi.stubEnv('SUPABASE_SECRET_KEY', 'sb_secret_abc');
  await saveDesign(KODE);
  const headers = new Headers(calls[0].init!.headers);
  expect(headers.get('apikey')).toBe('sb_secret_abc');
  expect(headers.has('authorization')).toBe(false);
});

test('tanpa konfigurasi Supabase: StoreError belum-diatur, tidak ada request', async () => {
  vi.stubEnv('SUPABASE_URL', '');
  await expect(saveDesign(KODE)).rejects.toBeInstanceOf(StoreError);
  await expect(saveDesign(KODE)).rejects.toMatchObject({ kind: 'belum-diatur' });
  await expect(loadKode('x7k2qp9a')).rejects.toMatchObject({ kind: 'belum-diatur' });
  expect(calls).toHaveLength(0);
});

test('Supabase menolak: StoreError gagal', async () => {
  fakeFetch.mockResolvedValueOnce(new Response('{"message":"permission denied"}', { status: 401 }));
  await expect(saveDesign(KODE)).rejects.toMatchObject({ kind: 'gagal' });
});

test('loadKode mengembalikan kode yang tersimpan, atau null kalau tidak ada', async () => {
  const id = await saveDesign(KODE);
  expect(await loadKode(id)).toBe(KODE);
  expect(await loadKode('zzzzzzzz')).toBeNull();
  const read = calls[calls.length - 1];
  expect(read.url).toBe(`${URL_DB}/rest/v1/desain?id=eq.zzzzzzzz&select=kode`);
});
