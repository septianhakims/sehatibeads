import { render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { PackScene } from './PackScene';

// jsdom tidak bisa WebGL: Canvas diganti tiruan; yang diuji hanya keputusan "bisa 3D atau tidak".
// Seperti Canvas asli, `fallback` selalu dipasang di dalam <canvas> (browser hanya menampilkannya bila canvas tidak didukung).
vi.mock('@react-three/fiber', async orig => ({
  ...(await orig<typeof import('@react-three/fiber')>()),
  Canvas: ({ fallback }: { fallback?: React.ReactNode }) => <canvas data-testid="canvas-3d">{fallback}</canvas>,
}));

const catalog = getCatalog();
const strands = [catalog.collections[0].strand];
const webgl = (ok: boolean) =>
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => (ok ? ({} as RenderingContext) : null));

afterEach(() => vi.restoreAllMocks());

test('browser bisa WebGL: kanvas tampil dan animasi tidak dilewati', () => {
  webgl(true);
  const onUnsupported = vi.fn();
  render(<PackScene strands={strands} catalog={catalog} onUnsupported={onUnsupported} />);
  expect(screen.getByTestId('canvas-3d')).toBeInTheDocument();
  expect(onUnsupported).not.toHaveBeenCalled();
});

test('browser tanpa WebGL: tidak ada kanvas dan induk diberi tahu supaya animasi dilewati', () => {
  webgl(false);
  const onUnsupported = vi.fn();
  render(<PackScene strands={strands} catalog={catalog} onUnsupported={onUnsupported} />);
  expect(screen.queryByTestId('canvas-3d')).not.toBeInTheDocument();
  expect(onUnsupported).toHaveBeenCalledTimes(1);
});
