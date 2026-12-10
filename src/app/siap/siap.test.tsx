import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import type { BuilderState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import { buildBase } from '@/bracelet/pattern';
import { strandOf } from '@/bracelet/test-utils';
import SiapClient from './SiapClient';

// Harga asli belum ada (HARGA.model null di production); tes memakai harga contoh pemilik.
vi.mock('@/order/harga', () => ({
  HARGA: { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 },
}));

// Link toko Shopee bisa diganti per tes (null = belum diisi pemilik).
const toko = vi.hoisted(() => ({ shopee: 'https://shopee.co.id/sehatibeads' as string | null }));
vi.mock('@/order/config', () => ({
  ADMIN_WHATSAPP: '6281535400881',
  get SHOPEE_URL() { return toko.shopee; },
}));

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
  toko.shopee = 'https://shopee.co.id/sehatibeads';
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

// Tombol WhatsApp baru jadi link setelah link pendek siap (atau gagal), jadi ditunggu dulu.
const waLink = () => screen.findByRole('link', { name: 'Kirim desain ke WhatsApp' });
const waText = async () => {
  const href = (await waLink()).getAttribute('href') ?? '';
  expect(href.startsWith('https://wa.me/6281535400881?text=')).toBe(true);
  return decodeURIComponent(href.split('?text=')[1]);
};

test('/siap: Pesan via WhatsApp membuka chat admin dengan rincian dan link desain', async () => {
  begin({ kind: 'koleksi', slug: 'peony' });
  render(<SiapClient />);
  const text = await waText();
  expect(text).toContain('Koleksi "Peony"');
  expect(text).toMatch(/Lihat desain: http:\/\/localhost(:\d+)?\/desain#1!b!senar,16,/);
  expect(await waLink()).toHaveAttribute('target', '_blank');
  expect(screen.queryByText(/Fitur ini menyusul/)).not.toBeInTheDocument();
});

test('/siap: kartu foto mengingatkan kirim fotonya di chat', async () => {
  begin({ kind: 'nol' });
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto' } });
  render(<SiapClient />);
  expect(await waText()).toContain('Kartu foto (fotonya aku kirim di chat ini)');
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
  expect(await waText()).toMatch(/Lihat desain: http:\/\/localhost(:\d+)?\/d\/x7k2qp9a$/);
  expect(await waText()).not.toContain('/desain#');
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('/api/desain');
  expect(init.method).toBe('POST');
  expect(JSON.parse(init.body).kode).toMatch(/^1!b!senar,16,/);
});

test('/siap: server menolak simpan, pesan tetap memakai link panjang', async () => {
  fetchMock.mockResolvedValue({ ok: false, json: async () => ({ error: 'x' }) });
  begin({ kind: 'nol' });
  render(<SiapClient />);
  expect(await waText()).toMatch(/Lihat desain: http:\/\/localhost(:\d+)?\/desain#1!b!/);
});

test('/siap: id balasan yang tidak wajar diabaikan', async () => {
  savedAs('../../evil');
  begin({ kind: 'nol' });
  render(<SiapClient />);
  expect(await waText()).toContain('/desain#');
});

test('/siap: selama link pendek belum siap, tombol terkunci dengan tulisan Menyiapkan pesan', () => {
  fetchMock.mockReturnValue(new Promise(() => {}));
  begin({ kind: 'nol' });
  render(<SiapClient />);
  expect(screen.getByRole('button', { name: /Menyiapkan pesan/ })).toBeDisabled();
  expect(screen.queryByRole('link', { name: 'Kirim desain ke WhatsApp' })).not.toBeInTheDocument();
});

test('/siap: 4 detik tanpa balasan, tombol aktif dengan link panjang', () => {
  vi.useFakeTimers();
  try {
    fetchMock.mockReturnValue(new Promise(() => {}));
    begin({ kind: 'nol' });
    render(<SiapClient />);
    act(() => { vi.advanceTimersByTime(3900); });
    expect(screen.queryByRole('link', { name: 'Kirim desain ke WhatsApp' })).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(200); });
    const href = screen.getByRole('link', { name: 'Kirim desain ke WhatsApp' }).getAttribute('href') ?? '';
    expect(decodeURIComponent(href)).toContain('/desain#1!b!');
  } finally {
    vi.useRealTimers();
  }
});

// Gelang penuh manik dengan satu hiasan: Rp10.000 + Rp3.000 (harga contoh di src/order/harga.ts).
const beginPriced = () => useBuilder.getState().dispatch({
  type: 'start', mode: 'single', strand: strandOf('senar', 16, ['pink', 'krem', 'hati', 'mutiara']), source: { kind: 'nol' },
});

test('/siap: rincian harga dan total, juga di pesan WhatsApp', async () => {
  beginPriced();
  render(<SiapClient />);
  const harga = screen.getByRole('list', { name: 'Rincian harga' });
  expect(harga).toHaveTextContent('Penuh manikRp10.000');
  expect(harga).toHaveTextContent('1 hiasanRp3.000');
  expect(screen.getByText('Total').parentElement).toHaveTextContent('TotalRp13.000');
  expect(await waText()).toContain('Total: Rp13.000');
});

test('/siap: dua langkah, konfirmasi desain di WhatsApp lalu checkout di Shopee dengan kode desain', async () => {
  savedAs('x7k2qp9a');
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  beginPriced();
  render(<SiapClient />);
  expect(screen.getByRole('heading', { name: /Konfirmasi desain/ })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Checkout di Shopee/ })).toBeInTheDocument();
  expect(await waText()).toContain('Kode desain: X7K2QP9A');
  expect(screen.getByText('X7K2QP9A')).toBeInTheDocument();
  expect(screen.getByText(/Pilih varian Rp13\.000/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Salin kode' }));
  expect(writeText).toHaveBeenCalledWith('X7K2QP9A');
  expect(await screen.findByRole('button', { name: 'Kode disalin' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Shopee/ })).toHaveAttribute('href', 'https://shopee.co.id/sehatibeads');
});

test('/siap: sebelum kirim WhatsApp diingatkan tunggu oke admin; sesudahnya Shopee jadi langkah utama, juga setelah halaman dibuka ulang', async () => {
  beginPriced();
  const { unmount } = render(<SiapClient />);
  expect(screen.getByText('Checkout setelah admin oke di WhatsApp ya.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Buka Shopee' })).toBeInTheDocument();
  const stop = (e: Event) => e.preventDefault(); // jsdom tidak bisa membuka WhatsApp
  document.addEventListener('click', stop);
  fireEvent.click(await waLink());
  document.removeEventListener('click', stop);
  expect(screen.queryByText('Checkout setelah admin oke di WhatsApp ya.')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Checkout di Shopee' })).toBeInTheDocument();
  unmount();
  render(<SiapClient />);
  expect(screen.getByRole('link', { name: 'Checkout di Shopee' })).toBeInTheDocument();
});

test('/siap: link pendek gagal, customer diminta menulis nomor WhatsApp di catatan Shopee', async () => {
  beginPriced();
  render(<SiapClient />);
  await waLink();
  expect(screen.getByText(/tulis nomor WhatsApp kamu di catatan pesanan/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Salin kode' })).not.toBeInTheDocument();
});

test('/siap: link toko Shopee belum diisi, tombol Shopee belum muncul', () => {
  toko.shopee = null;
  beginPriced();
  render(<SiapClient />);
  expect(screen.queryByRole('link', { name: /Shopee/ })).not.toBeInTheDocument();
  expect(screen.getByText('Link toko Shopee menyusul.')).toBeInTheDocument();
});
