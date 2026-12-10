import { render, screen } from '@testing-library/react';
import Home from './page';
import CollectionCard from '@/components/CollectionCard';
import { getCatalog } from '@/catalog';
import { collectionPrice, rupiah } from '@/order/price';

// Harga asli belum ada (HARGA.model null di production); tes memakai harga contoh pemilik.
vi.mock('@/order/harga', () => ({
  HARGA: { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 },
}));

test('beranda menampilkan logo brand sebagai judul halaman', () => {
  render(<Home />);
  const h1 = screen.getByRole('heading', { level: 1, name: 'Sehati Beads' });
  expect(h1.querySelector('img')).toHaveAttribute('src', '/brand/logo.webp');
});
test('tiga pintu dengan tujuan benar', () => {
  render(<Home />);
  expect(screen.getByRole('link', { name: 'Rakit Gelangmu' })).toHaveAttribute('href', '/rakit');
  expect(screen.getByRole('link', { name: 'Lihat Koleksi' })).toHaveAttribute('href', '/koleksi');
  expect(screen.getByRole('link', { name: 'Gelang Couple' })).toHaveAttribute('href', '/couple');
});
test('menampilkan koleksi contoh', () => {
  render(<Home />);
  expect(screen.getByText('Peony')).toBeInTheDocument();
});
test('menampilkan label dan cara kerja', () => {
  render(<Home />);
  expect(screen.getByText('HANDMADE WITH LOVE')).toBeInTheDocument();
  expect(screen.getByText('Pilih tali & ukuran')).toBeInTheDocument();
  expect(screen.getByText('Rakit manik & hiasan')).toBeInTheDocument();
  expect(screen.getByText('Konfirmasi di WhatsApp, checkout di Shopee')).toBeInTheDocument();
});
test('kartu koleksi menaut ke halaman koleksi', () => {
  render(<Home />);
  expect(screen.getByRole('link', { name: /Peony/ })).toHaveAttribute('href', '/koleksi/peony');
});
test('nama tautan kartu koleksi = label, nama, harga (gelang dekoratif)', () => {
  const catalog = getCatalog();
  const peony = catalog.collections.find(c => c.slug === 'peony')!;
  render(<CollectionCard design={peony} catalog={catalog} />);
  expect(screen.getByRole('link')).toHaveAccessibleName(`Special made by Sehati Beads ${peony.name} ${rupiah(collectionPrice(peony, catalog)!)}`);
});
test('gelang di beranda dekoratif: satu-satunya gambar yang dibacakan adalah logo', () => {
  render(<Home />);
  expect(screen.getAllByRole('img')).toEqual([screen.getByRole('img', { name: 'Sehati Beads' })]);
  expect(screen.queryByRole('group', { name: 'Pratinjau gelang' })).not.toBeInTheDocument();
});
describe('CollectionCard harga', () => {
  const catalog = getCatalog();
  const base = catalog.collections[0];
  test('harga null dihitung dari desainnya (harga model + hiasan)', () => {
    const design = { ...base, priceIdr: null };
    render(<CollectionCard design={design} catalog={catalog} />);
    expect(screen.getByText(rupiah(collectionPrice(design, catalog)!))).toBeInTheDocument();
  });
  test('harga angka diformat rupiah', () => {
    render(<CollectionCard design={{ ...base, priceIdr: 85000 }} catalog={catalog} />);
    expect(screen.getByText('Rp85.000')).toBeInTheDocument();
  });
});

test('beranda tanpa header tombol Kembali', () => {
  render(<Home />);
  expect(screen.queryByRole('button', { name: 'Kembali' })).not.toBeInTheDocument();
});
