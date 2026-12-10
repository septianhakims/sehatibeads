// @vitest-environment node
import { beforeEach, expect, test, vi } from 'vitest';

const loadKode = vi.hoisted(() => vi.fn<(id: string) => Promise<string | null>>());
vi.mock('next/cache', () => ({ cacheLife: vi.fn() }));
vi.mock('@/order/store', () => ({ loadKode }));

import { kodeFor } from './kode';

beforeEach(() => {
  loadKode.mockReset();
  loadKode.mockResolvedValue('1!b!senar,16,pink*2');
});

test('kode desain ditulis kapital (dari catatan Shopee) tetap ketemu', async () => {
  expect(await kodeFor('AB12CD34')).toBe('1!b!senar,16,pink*2');
  expect(loadKode).toHaveBeenCalledWith('ab12cd34');
});

test('id yang bentuknya salah tidak ditanyakan ke database', async () => {
  expect(await kodeFor('ab12')).toBeNull();
  expect(await kodeFor('ab12cd3!')).toBeNull();
  expect(loadKode).not.toHaveBeenCalled();
});
