// @vitest-environment node
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { shortId } from '@/order/shortLink';
import { POST } from './route';

const KODE = '1!b!senar,16,pink:10.tali:20.hati.mutiara';
const post = (body: unknown) =>
  POST(new Request('http://localhost/api/desain', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }));

const fakeFetch = vi.fn(async (_input: string | URL | Request, init?: RequestInit) =>
  init?.method === 'POST' ? new Response(null, { status: 201 }) : Response.json([{ kode: KODE }]),
);

beforeEach(() => {
  fakeFetch.mockClear();
  vi.stubGlobal('fetch', fakeFetch);
  vi.stubEnv('SUPABASE_URL', 'https://abc.supabase.co');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'eyJhbGciOi.rahasia.tanda');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('POST /api/desain menyimpan desain dan mengembalikan id pendek', async () => {
  const res = await post({ kode: KODE });
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ id: await shortId(KODE) });
});

test('POST /api/desain menolak desain yang tidak bisa dibaca, tanpa menyentuh database', async () => {
  for (const body of [{ kode: '1!b!senar,16,zamrud:3' }, { kode: 'halo' }, { kode: 7 }, {}, 'bukan json']) {
    const res = await post(body);
    expect(res.status).toBe(400);
  }
  expect(fakeFetch).not.toHaveBeenCalled();
});

test('POST /api/desain tanpa Supabase: 503, supaya halaman pakai link panjang', async () => {
  vi.stubEnv('SUPABASE_URL', '');
  const res = await post({ kode: KODE });
  expect(res.status).toBe(503);
});
