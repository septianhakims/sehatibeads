import { render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { strandOf } from '@/bracelet/test-utils';
import { encodeDesign } from '@/order/share';
import DesainClient from './DesainClient';

// Harga asli belum ada (HARGA.model null di production); tes memakai harga contoh pemilik.
vi.mock('@/order/harga', () => ({
  HARGA: { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 },
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

afterEach(() => { window.location.hash = ''; });

test('/desain: gelang dari link, urutan manik bernomor, dan jumlah per jenis', () => {
  const strand = strandOf('senar', 16, ['pink', 'pink', 'tali', 'tali', 'tali', 'hati', 'mutiara']);
  window.location.hash = '#' + encodeDesign({ strands: [strand], card: 'biasa' });
  render(<DesainClient />);
  expect(screen.getByRole('heading', { level: 1, name: 'Desain pesanan' })).toBeInTheDocument();
  expect(screen.getByText('Tali senar elastis · 16 cm · Satu blok · 4 manik')).toBeInTheDocument();
  const rows = within(screen.getByRole('list', { name: 'Urutan manik' })).getAllByRole('listitem').map(li => li.textContent);
  expect(rows).toEqual(['1Pink', '2Pink', 'Tali kosong 0,9 cm', '3Hati', '4Mutiara']);
  const pick = within(screen.getByRole('list', { name: 'Jumlah per jenis' })).getAllByRole('listitem').map(li => li.textContent);
  expect(pick).toEqual(['Pink×2', 'Hati×1', 'Mutiara×1', 'Tali kosong0,9 cm']);
  expect(screen.getByRole('img', { name: 'Pratinjau kartu' })).toBeInTheDocument();
  expect(screen.getByText('Total harga').parentElement).toHaveTextContent('Total hargaRp13.000');
});

test('/desain: couple dengan kartu foto menampilkan dua gelang dan catatan foto', () => {
  const duo = getCatalog().collections.find(c => c.slug === 'sehati-duo')!;
  window.location.hash = '#' + encodeDesign({ strands: [duo.strand, duo.partner!], card: 'foto' });
  render(<DesainClient />);
  expect(screen.getByRole('heading', { level: 2, name: 'Gelang 1' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'Gelang 2' })).toBeInTheDocument();
  expect(screen.getByText(/foto dari customer dikirim lewat chat WhatsApp/)).toBeInTheDocument();
});

test('/desain: link rusak menjelaskan masalahnya', () => {
  window.location.hash = '#1!b!senar,16,pink.zamrud:3';
  render(<DesainClient />);
  expect(screen.getByText(/Manik tidak dikenal: zamrud/)).toBeInTheDocument();
});
