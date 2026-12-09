import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import type { BuilderState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import { buildBase } from '@/bracelet/pattern';
import { strandOf } from '@/bracelet/test-utils';
import SiapClient from './SiapClient';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

const strand = getCatalog().collections[0].strand;
const begin = (source: BuilderState['source']) =>
  useBuilder.getState().dispatch({ type: 'start', mode: 'single', strand, source });

// Default: simpan link pendek gagal (offline), jadi pesan memakai link panjang /desain#….
const fetchMock = vi.fn();
const savedAs = (id: string) => fetchMock.mockResolvedValue({ ok: true, json: async () => ({ id }) });

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockRejectedValue(new Error('offline'));
  vi.stubGlobal('fetch', fetchMock);
  push.mockReset();
  replace.mockReset();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

afterEach(() => { vi.unstubAllGlobals(); });

test('/siap: pesanan koleksi menaut Kembali ke produk, tanpa Ubah desain', () => {
  begin({ kind: 'koleksi', slug: 'peony' });
  render(<SiapClient />);
  expect(screen.getByRole('link', { name: 'Kembali ke produk' })).toHaveAttribute('href', '/koleksi/peony');
  expect(screen.queryByRole('link', { name: 'Ubah desain' })).not.toBeInTheDocument();
});

test('/siap: desain rakitan tetap menaut Ubah desain ke editor', () => {
  begin({ kind: 'nol' });
  render(<SiapClient />);
  expect(screen.getByRole('link', { name: 'Ubah desain' })).toHaveAttribute('href', '/rakit/editor');
  expect(screen.queryByRole('link', { name: 'Kembali ke produk' })).not.toBeInTheDocument();
});

const waText = () => {
  const href = screen.getByRole('link', { name: 'Pesan via WhatsApp' }).getAttribute('href') ?? '';
  expect(href.startsWith('https://wa.me/6281535400881?text=')).toBe(true);
  return decodeURIComponent(href.split('?text=')[1]);
};

test('/siap: Pesan via WhatsApp membuka chat admin dengan rincian dan link desain', () => {
  begin({ kind: 'koleksi', slug: 'peony' });
  render(<SiapClient />);
  const text = waText();
  expect(text).toContain('Koleksi "Peony"');
  expect(text).toMatch(/Lihat desain: http:\/\/localhost(:\d+)?\/desain#1!b!senar,16,/);
  expect(screen.getByRole('link', { name: 'Pesan via WhatsApp' })).toHaveAttribute('target', '_blank');
  expect(screen.queryByText(/Fitur ini menyusul/)).not.toBeInTheDocument();
});

test('/siap: kartu foto mengingatkan kirim fotonya di chat', () => {
  begin({ kind: 'nol' });
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto' } });
  render(<SiapClient />);
  expect(waText()).toContain('Kartu foto (fotonya aku kirim di chat ini)');
  expect(screen.getByText(/kirim foto kartunya di chat/)).toBeInTheDocument();
});

test('/siap: jumlah manik tidak menghitung tali kosong', () => {
  const s = buildBase(strandOf('senar', 16, []), ['pink', 'lilac'], 'seling', getCatalog(), undefined, 'blok');
  useBuilder.getState().dispatch({ type: 'start', mode: 'single', strand: s, source: { kind: 'nol' } });
  render(<SiapClient />);
  const beads = s.items.filter(i => i.beadId !== 'tali').length;
  expect(screen.getByText(`Tali senar elastis · 16 cm · Satu blok · ${beads} manik`)).toBeInTheDocument();
});

test('/siap: begitu desain tersimpan, pesan WhatsApp memakai link pendek /d/<id>', async () => {
  savedAs('x7k2qp9a');
  begin({ kind: 'koleksi', slug: 'peony' });
  render(<SiapClient />);
  await waitFor(() => expect(waText()).toMatch(/Lihat desain: http:\/\/localhost(:\d+)?\/d\/x7k2qp9a$/));
  expect(waText()).not.toContain('/desain#');
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('/api/desain');
  expect(init.method).toBe('POST');
  expect(JSON.parse(init.body).kode).toMatch(/^1!b!senar,16,/);
});

test('/siap: server menolak simpan, pesan tetap memakai link panjang', async () => {
  fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: 'x' }) });
  begin({ kind: 'nol' });
  render(<SiapClient />);
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  await new Promise(r => setTimeout(r, 0));
  expect(waText()).toMatch(/Lihat desain: http:\/\/localhost(:\d+)?\/desain#1!b!/);
});

test('/siap: id balasan yang tidak wajar diabaikan', async () => {
  savedAs('../../evil');
  begin({ kind: 'nol' });
  render(<SiapClient />);
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  await new Promise(r => setTimeout(r, 0));
  expect(waText()).toContain('/desain#');
});
