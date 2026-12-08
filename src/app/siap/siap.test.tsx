import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import type { BuilderState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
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

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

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
