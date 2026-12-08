import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Strand } from '@/catalog';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import KemasClient, { END_PAUSE_MS, KEMAS_SEEN_KEY } from './KemasClient';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

// three.js tidak bisa jalan di jsdom: adegan 3D diganti tiruan yang bisa memicu "selesai" dan "tanpa WebGL".
vi.mock('@/pack3d/PackScene', () => ({
  PackScene: ({ strands, onDone, onUnsupported }: { strands: Strand[]; onDone?: () => void; onUnsupported?: () => void }) => (
    <div data-testid="pack-scene" data-strands={strands.length}>
      <button type="button" onClick={onDone}>tiruan-selesai</button>
      <button type="button" onClick={onUnsupported}>tiruan-tanpa-webgl</button>
    </div>
  ),
}));

const CAPTION = 'Gelangmu sedang dikemas dengan cinta…';
const strand = getCatalog().collections[0].strand;
const start = () => useBuilder.getState().dispatch({ type: 'start', mode: 'single', source: { kind: 'nol' }, strand });
const reduceMotion = (on: boolean) => {
  const base = window.matchMedia('');
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...base, media: q, matches: on && q.includes('prefers-reduced-motion') }));
};

beforeEach(() => {
  sessionStorage.clear();
  useBuilder.setState({ ...initialState });
  push.mockReset();
  replace.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('kunjungan pertama: animasi kemas 3D dengan teks dan tombol Lewati', async () => {
  start();
  render(<KemasClient />);
  expect(await screen.findByTestId('pack-scene')).toHaveAttribute('data-strands', '1');
  expect(screen.getByText(CAPTION)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lewati' })).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
});

test('animasi selesai: jeda sebentar, lalu /siap dan ditandai sudah dilihat', async () => {
  start();
  render(<KemasClient />);
  const doneButton = await screen.findByRole('button', { name: 'tiruan-selesai' });
  vi.useFakeTimers();
  act(() => doneButton.click());
  expect(replace).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(END_PAUSE_MS));
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(sessionStorage.getItem(KEMAS_SEEN_KEY)).toBe('1');
});

test('tombol Lewati membuka /siap dan menandai sudah dilihat', async () => {
  start();
  render(<KemasClient />);
  await userEvent.click(screen.getByRole('button', { name: 'Lewati' }));
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(sessionStorage.getItem(KEMAS_SEEN_KEY)).toBe('1');
});

test('browser tanpa WebGL: animasi dilewati, langsung /siap', async () => {
  start();
  render(<KemasClient />);
  await userEvent.click(await screen.findByRole('button', { name: 'tiruan-tanpa-webgl' }));
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('couple: kedua gelang ikut masuk pouch', async () => {
  useBuilder.getState().dispatch({ type: 'start', mode: 'couple', source: { kind: 'nol' }, strand, partner: strand });
  render(<KemasClient />);
  expect(await screen.findByTestId('pack-scene')).toHaveAttribute('data-strands', '2');
});

test('item berikutnya dalam kunjungan yang sama: transisi pita singkat, bukan animasi 3D', () => {
  vi.useFakeTimers();
  sessionStorage.setItem(KEMAS_SEEN_KEY, '1');
  start();
  render(<KemasClient />);
  expect(screen.queryByTestId('pack-scene')).not.toBeInTheDocument();
  expect(screen.getByText(CAPTION)).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalledWith('/siap');
  act(() => vi.advanceTimersByTime(1600));
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('kartu foto: belum ada desain 3D, langsung /siap', () => {
  start();
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto', photoUrl: 'blob:x' } });
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(screen.queryByTestId('pack-scene')).not.toBeInTheDocument();
});

test('HP dengan "kurangi gerakan": animasi dilewati, langsung /siap', () => {
  reduceMotion(true);
  start();
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(screen.queryByTestId('pack-scene')).not.toBeInTheDocument();
});

test('tanpa gelang mengarahkan ke /rakit', () => {
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/rakit');
  expect(screen.queryByTestId('pack-scene')).not.toBeInTheDocument();
});
