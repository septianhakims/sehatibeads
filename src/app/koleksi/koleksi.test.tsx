import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { hasUnavailableBead } from '@/catalog/availability';
import { lengthStatus } from '@/bracelet/length';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import KoleksiClient from './KoleksiClient';
import DetailPage, { generateStaticParams } from './[slug]/page';
import DetailClient from './[slug]/DetailClient';

const push = vi.fn();
const replace = vi.fn();
let params = new URLSearchParams();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => params,
  notFound: () => { throw new Error('NEXT_NOT_FOUND'); },
}));

const catalog = getCatalog();
const design = (slug: string) => catalog.collections.find(c => c.slug === slug)!;

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  params = new URLSearchParams();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

test('/koleksi: judul Koleksi, dan Pilih inspirasimu dengan remix=1', () => {
  const { unmount } = render(<KoleksiClient />);
  expect(screen.getByRole('heading', { level: 1, name: 'Koleksi' })).toBeInTheDocument();
  expect(screen.getAllByRole('link')).toHaveLength(catalog.collections.length);
  unmount();
  params = new URLSearchParams('remix=1');
  render(<KoleksiClient />);
  expect(screen.getByRole('heading', { level: 1, name: 'Pilih inspirasimu' })).toBeInTheDocument();
});

test('/koleksi: mode=couple terbawa ke tautan detail', () => {
  params = new URLSearchParams('remix=1&mode=couple');
  render(<KoleksiClient />);
  const hrefs = screen.getAllByRole('link').map(a => a.getAttribute('href'));
  expect(hrefs).toContain('/koleksi/peony?mode=couple');
  params = new URLSearchParams();
});

test('/koleksi: tanpa mode, tautan detail polos', () => {
  render(<KoleksiClient />);
  expect(screen.getAllByRole('link').map(a => a.getAttribute('href'))).toContain('/koleksi/peony');
});

test('hasUnavailableBead: cloud ya, peony tidak', () => {
  expect(hasUnavailableBead(design('cloud').strand, catalog)).toBe(true);
  expect(hasUnavailableBead(design('peony').strand, catalog)).toBe(false);
});

test('slug tak dikenal memicu notFound, dan slug katalog tersedia statis', async () => {
  await expect(DetailPage({ params: Promise.resolve({ slug: 'tidak-ada' }) })).rejects.toThrow('NEXT_NOT_FOUND');
  expect(generateStaticParams().map(p => p.slug)).toEqual(catalog.collections.map(c => c.slug));
});

test('detail menampilkan nama, deskripsi, dan harga dikonfirmasi admin', () => {
  render(<DetailClient design={design('peony')} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Peony' })).toBeInTheDocument();
  expect(screen.getByText(design('peony').description)).toBeInTheDocument();
  expect(screen.getByText('harga dikonfirmasi admin')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Tali senar elastis/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
});

test('Beli apa adanya menuju /kartu dengan sumber koleksi', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: 'Beli apa adanya' }));
  const s = useBuilder.getState();
  expect(s.source).toEqual({ kind: 'koleksi', slug: 'peony' });
  expect(s.mode).toBe('single');
  expect(s.strands[0]).toEqual(design('peony').strand);
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('Remix menuju editor', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: 'Remix desain ini' }));
  expect(push).toHaveBeenCalledWith('/rakit/editor');
  expect(useBuilder.getState().source).toEqual({ kind: 'koleksi', slug: 'peony' });
});

test('koleksi habis menonaktifkan tombol beli dan remix', () => {
  render(<DetailClient design={design('cloud')} />);
  expect(screen.getByRole('button', { name: 'Beli apa adanya' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Remix desain ini' })).toBeDisabled();
});

test('ganti ukuran sebelum beli mengubah wristCm gelang', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: '15 cm' }));
  await user.click(screen.getByRole('button', { name: 'Beli apa adanya' }));
  expect(useBuilder.getState().strands[0].wristCm).toBe(15);
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('ganti tali sebelum remix mengubah cordId', async () => {
  const user = userEvent.setup();
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: /Tali benang/ }));
  await user.click(screen.getByRole('button', { name: 'Remix desain ini' }));
  expect(useBuilder.getState().strands[0].cordId).toBe('benang');
});

test('tali habis menonaktifkan tombol', () => {
  const cords = catalog.cords.map(c => (c.id === 'senar' ? { ...c, available: false } : c));
  render(<DetailClient design={design('peony')} catalog={{ ...catalog, cords }} />);
  expect(screen.getByRole('button', { name: 'Beli apa adanya' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Remix desain ini' })).toBeDisabled();
});

test('mode=couple memulai mode couple dari detail', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('mode=couple');
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: 'Remix desain ini' }));
  expect(useBuilder.getState().mode).toBe('couple');
  expect(push).toHaveBeenCalledWith('/rakit/editor');
});

test('mode=couple: Beli apa adanya membuat pasangan lalu ke /kartu', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('mode=couple');
  render(<DetailClient design={design('peony')} />);
  await user.click(screen.getByRole('button', { name: 'Beli apa adanya' }));
  expect(useBuilder.getState().strands).toHaveLength(2);
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('mode=couple: ukuran Gelang 2 diatur terpisah sebelum Beli apa adanya', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('mode=couple');
  render(<DetailClient design={design('peony')} />);
  const g1 = within(screen.getByRole('region', { name: 'Gelang 1' }));
  const g2 = within(screen.getByRole('region', { name: 'Gelang 2' }));
  expect(g2.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(g2.getByRole('button', { name: '18 cm' }));
  expect(g1.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'Beli apa adanya' }));
  const s = useBuilder.getState();
  expect(s.strands).toHaveLength(2);
  expect(s.strands[0].wristCm).toBe(16);
  expect(s.strands[1].wristCm).toBe(18);
  expect(lengthStatus(s.strands[1], catalog).state).toBe('pas');
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('tanpa mode couple hanya ada satu pilihan tali', () => {
  render(<DetailClient design={design('peony')} />);
  expect(screen.queryByRole('region', { name: 'Gelang 2' })).not.toBeInTheDocument();
});
