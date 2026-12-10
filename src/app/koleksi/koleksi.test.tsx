import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { collectionPrice, rupiah } from '@/order/price';
import { hasUnavailableBead } from '@/catalog/availability';
import { lengthStatus } from '@/bracelet/length';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import KoleksiClient from './KoleksiClient';
import { generateStaticParams } from './[slug]/page';
import KoleksiDetail from './[slug]/KoleksiDetail';
import DetailClient from './[slug]/DetailClient';

// Harga asli belum ada (HARGA.model null di production); tes memakai harga contoh pemilik.
vi.mock('@/order/harga', () => ({
  HARGA: { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 },
}));

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
  notFound: () => { throw new Error('NEXT_NOT_FOUND'); },
}));

const catalog = getCatalog();
const design = (slug: string) => catalog.collections.find(c => c.slug === slug)!;

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

test('/koleksi: judul, label, dan satu kartu per produk (couple ikut di daftar)', () => {
  render(<KoleksiClient />);
  expect(screen.getByRole('heading', { level: 1, name: 'Koleksi' })).toBeInTheDocument();
  expect(screen.getAllByText('Special made by Sehati Beads').length).toBeGreaterThan(1);
  expect(within(screen.getByRole('main')).getAllByRole('link').map(a => a.getAttribute('href'))).toEqual(
    catalog.collections.map(c => `/koleksi/${c.slug}`),
  );
  expect(screen.getAllByText('Couple')).toHaveLength(1);
});

test('/koleksi: tanpa foto header tampil banner 3 gelang dekoratif', () => {
  render(<KoleksiClient />);
  const banner = screen.getByTestId('koleksi-banner');
  expect(banner.querySelectorAll('[data-bead-uid]').length).toBeGreaterThan(0);
  expect(screen.queryByRole('img', { name: 'Koleksi Sehati Beads' })).not.toBeInTheDocument();
});

test('/koleksi: dengan foto header tampil <img> alt Koleksi Sehati Beads', () => {
  render(<KoleksiClient catalog={{ ...catalog, collectionHeaderPhoto: '/koleksi/header.jpg' }} />);
  expect(screen.getByRole('img', { name: 'Koleksi Sehati Beads' })).toHaveAttribute('src', '/koleksi/header.jpg');
  expect(screen.queryByTestId('koleksi-banner')).not.toBeInTheDocument();
});

test('/koleksi: kartu memakai foto bila ada, render gelang bila tidak', () => {
  const collections = catalog.collections.map(c => (c.slug === 'peony' ? { ...c, photos: ['/koleksi/peony/1.jpg'] } : c));
  render(<KoleksiClient catalog={{ ...catalog, collections }} />);
  expect(screen.getByRole('img', { name: 'Peony' })).toHaveAttribute('src', '/koleksi/peony/1.jpg');
  expect(screen.queryByRole('img', { name: 'Cloud' })).not.toBeInTheDocument();
});

test('/koleksi: cloud sementara habis, Sehati Duo tidak', () => {
  render(<KoleksiClient />);
  expect(within(screen.getByRole('link', { name: /Cloud/ })).getByText('sementara habis')).toBeInTheDocument();
  expect(within(screen.getByRole('link', { name: /Sehati Duo/ })).queryByText('sementara habis')).not.toBeInTheDocument();
});

test('hasUnavailableBead: cloud ya, peony tidak', () => {
  expect(hasUnavailableBead(design('cloud').strand, catalog)).toBe(true);
  expect(hasUnavailableBead(design('peony').strand, catalog)).toBe(false);
});

test('slug tak dikenal memicu notFound, dan slug katalog tersedia statis', async () => {
  await expect(KoleksiDetail({ params: Promise.resolve({ slug: 'tidak-ada' }) })).rejects.toThrow('NEXT_NOT_FOUND');
  expect(generateStaticParams().map(p => p.slug)).toEqual(catalog.collections.map(c => c.slug));
});

test('detail: nama, label, deskripsi, harga, ukuran bawaan; tanpa pilihan tali dan tanpa Remix', () => {
  render(<DetailClient design={design('peony')} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Peony' })).toBeInTheDocument();
  expect(screen.getByText('Special made by Sehati Beads')).toBeInTheDocument();
  expect(screen.getByText(design('peony').description)).toBeInTheDocument();
  expect(screen.getByText(rupiah(collectionPrice(design('peony'), catalog)!))).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByRole('button', { name: /Tali/ })).not.toBeInTheDocument();
  expect(screen.queryByText('Pilih tali')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Remix/ })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Beli apa adanya' })).not.toBeInTheDocument();
});

test('detail: galeri foto bila ada, render gelang bila tidak', () => {
  const photos = ['/koleksi/peony/1.jpg', '/koleksi/peony/2.jpg'];
  const { container, unmount } = render(<DetailClient design={{ ...design('peony'), photos }} />);
  expect(screen.getAllByRole('img').map(i => i.getAttribute('src'))).toEqual(photos);
  expect(container.querySelector('[data-bead-uid]')).toBeNull();
  unmount();
  const second = render(<DetailClient design={design('peony')} />);
  expect(screen.queryAllByRole('img')).toHaveLength(0);
  expect(second.container.querySelectorAll('[data-bead-uid]').length).toBeGreaterThan(0);
});

test('detail couple tanpa foto: dua gelang dirender', () => {
  const { container } = render(<DetailClient design={design('sehati-duo')} />);
  const uids = [...container.querySelectorAll('[data-bead-uid]')].map(e => e.getAttribute('data-bead-uid')!);
  expect(uids.some(u => u.startsWith('sehati-duo-1'))).toBe(true);
  expect(uids.some(u => u.startsWith('sehati-duo-2'))).toBe(true);
});

test('Pesan single 18 cm: gelang pas, sumber koleksi, ke /kartu, riwayat kosong', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: '18 cm' }));
  await user.click(screen.getByRole('button', { name: 'Pesan' }));
  const s = useBuilder.getState();
  expect(s.source).toEqual({ kind: 'koleksi', slug: 'peony' });
  expect(s.mode).toBe('single');
  expect(s.strands).toHaveLength(1);
  expect(s.strands[0].wristCm).toBe(18);
  expect(s.strands[0].cordId).toBe('senar');
  expect(lengthStatus(s.strands[0], catalog).state).toBe('pas');
  expect(s.history).toEqual([]);
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('Pesan tanpa ganti ukuran memakai gelang katalog apa adanya', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: 'Pesan' }));
  expect(useBuilder.getState().strands[0]).toEqual(design('peony').strand);
});

test('produk couple: dua pemilih ukuran, dua gelang, masing-masing ukurannya', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('sehati-duo')} />);
  const g1 = within(screen.getByRole('region', { name: 'Gelang 1' }));
  const g2 = within(screen.getByRole('region', { name: 'Gelang 2' }));
  expect(g1.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  expect(g2.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(g2.getByRole('button', { name: '18 cm' }));
  expect(g1.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'Pesan' }));
  const s = useBuilder.getState();
  expect(s.mode).toBe('couple');
  expect(s.active).toBe(0);
  expect(s.strands).toHaveLength(2);
  expect(s.strands.map(x => x.wristCm)).toEqual([16, 18]);
  expect(s.strands[1].items.some(i => i.uid.startsWith('sehati-duo-2') || i.beadId === 'biru')).toBe(true);
  expect(s.strands.every(x => lengthStatus(x, catalog).state === 'pas')).toBe(true);
  expect(s.source).toEqual({ kind: 'koleksi', slug: 'sehati-duo' });
  expect(s.history).toEqual([]);
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('produk non-couple hanya satu pemilih ukuran', () => {
  render(<DetailClient design={design('peony')} />);
  expect(screen.queryByRole('region', { name: 'Gelang 1' })).not.toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Gelang 2' })).not.toBeInTheDocument();
});

test('produk habis menonaktifkan Pesan', () => {
  render(<DetailClient design={design('cloud')} />);
  expect(screen.getByRole('button', { name: 'Pesan' })).toBeDisabled();
  expect(screen.getByText('sementara habis')).toBeInTheDocument();
});

test('produk couple habis bila gelang 2 punya manik habis', () => {
  const duo = design('sehati-duo');
  const partner = { ...duo.partner!, items: [{ uid: 'x', beadId: 'rose' }] };
  render(<DetailClient design={{ ...duo, partner }} />);
  expect(screen.getByRole('button', { name: 'Pesan' })).toBeDisabled();
});
