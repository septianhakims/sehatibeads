// @vitest-environment node
import { expect, test } from 'vitest';
import { isKode, isShortId, shortId } from './shortLink';

const KODE = '1!b!senar,16,pink:10.tali:20.hati.mutiara';

test('shortId: 8 huruf/angka, sama untuk kode yang sama', async () => {
  const id = await shortId(KODE);
  expect(id).toMatch(/^[0-9a-z]{8}$/);
  expect(await shortId(KODE)).toBe(id);
});

test('shortId: kode berbeda dapat id berbeda', async () => {
  expect(await shortId(KODE)).not.toBe(await shortId(KODE.replace('pink:10', 'pink:11')));
});

test('isShortId hanya menerima 8 huruf kecil/angka', () => {
  expect(isShortId('x7k2qp9a')).toBe(true);
  expect(isShortId('X7K2QP9A')).toBe(false);
  expect(isShortId('x7k2qp')).toBe(false);
  expect(isShortId('x7k2qp9a/')).toBe(false);
  expect(isShortId(undefined)).toBe(false);
});

test('isKode menolak karakter di luar format link dan kode kepanjangan', () => {
  expect(isKode(KODE)).toBe(true);
  expect(isKode('1!b!Senar,16,pink')).toBe(false);
  expect(isKode('1!b!senar,16,pink mutiara')).toBe(false);
  expect(isKode('')).toBe(false);
  expect(isKode(42)).toBe(false);
  expect(isKode('1!b!senar,16,' + 'pink.'.repeat(900))).toBe(false);
});
