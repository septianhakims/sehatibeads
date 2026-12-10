import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { collectionPrice, rupiah } from '@/order/price';
import CollectionCard from './CollectionCard';

// Harga asli belum ada (HARGA.model null di production); tes memakai harga contoh pemilik.
vi.mock('@/order/harga', () => ({
  HARGA: { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 },
}));

const catalog = getCatalog();
const design = (slug: string) => catalog.collections.find(c => c.slug === slug)!;

test('kartu: foto sampul <img> alt = nama, tanpa render gelang', () => {
  const peony = { ...design('peony'), photos: ['/koleksi/peony/1.jpg', '/koleksi/peony/2.jpg'] };
  render(<CollectionCard design={peony} catalog={catalog} />);
  const img = screen.getByRole('img', { name: 'Peony' });
  expect(img).toHaveAttribute('src', '/koleksi/peony/1.jpg');
  expect(screen.getAllByRole('img')).toHaveLength(1);
});

test('kartu: tanpa foto memakai render gelang dekoratif', () => {
  const { container } = render(<CollectionCard design={design('peony')} catalog={catalog} />);
  expect(screen.queryAllByRole('img')).toHaveLength(0);
  expect(container.querySelector('[data-bead-uid]')).not.toBeNull();
});

test('kartu: label Special made by Sehati Beads, nama, harga, tautan detail', () => {
  render(<CollectionCard design={design('peony')} catalog={catalog} />);
  expect(screen.getByText('Special made by Sehati Beads')).toBeInTheDocument();
  expect(screen.getByText('Peony')).toBeInTheDocument();
  expect(screen.getByText(rupiah(collectionPrice(design('peony'), catalog)!))).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/koleksi/peony');
});

test('kartu: chip Couple hanya untuk produk berpartner', () => {
  const { unmount } = render(<CollectionCard design={design('sehati-duo')} catalog={catalog} />);
  expect(screen.getByText('Couple')).toBeInTheDocument();
  unmount();
  render(<CollectionCard design={design('peony')} catalog={catalog} />);
  expect(screen.queryByText('Couple')).not.toBeInTheDocument();
});

test('kartu: sementara habis lewat designUnavailable, termasuk gelang 2', () => {
  const duo = design('sehati-duo');
  const partner = { ...duo.partner!, items: [{ uid: 'x', beadId: 'rose' }] };
  const { unmount } = render(<CollectionCard design={{ ...duo, partner }} catalog={catalog} />);
  expect(screen.getByText('sementara habis')).toBeInTheDocument();
  unmount();
  render(<CollectionCard design={duo} catalog={catalog} />);
  expect(screen.queryByText('sementara habis')).not.toBeInTheDocument();
});
