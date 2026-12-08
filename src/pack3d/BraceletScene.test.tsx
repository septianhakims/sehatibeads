import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { BraceletScene } from './BraceletScene';

// jsdom tidak bisa WebGL: Canvas diganti tiruan; `fallback` dipasang di dalam <canvas> seperti Canvas asli.
vi.mock('@react-three/fiber', async orig => ({
  ...(await orig<typeof import('@react-three/fiber')>()),
  Canvas: ({ fallback }: { fallback?: React.ReactNode }) => <canvas data-testid="canvas-3d">{fallback}</canvas>,
}));

const catalog = getCatalog();
const strand = catalog.collections[0].strand;
const webgl = (ok: boolean) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => (ok ? ({} as RenderingContext) : null));

afterEach(() => vi.restoreAllMocks());

test('browser bisa WebGL: gelang 3D tampil', () => {
  webgl(true);
  render(<BraceletScene strand={strand} catalog={catalog} />);
  expect(screen.getByTestId('canvas-3d')).toBeInTheDocument();
});

test('browser tanpa WebGL: pesan singkat, bukan kanvas kosong', () => {
  webgl(false);
  render(<BraceletScene strand={strand} catalog={catalog} />);
  expect(screen.queryByTestId('canvas-3d')).not.toBeInTheDocument();
  expect(screen.getByText(/belum bisa menampilkan 3D/)).toBeInTheDocument();
});
