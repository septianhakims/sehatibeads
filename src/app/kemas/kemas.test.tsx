import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import KemasClient, { VIDEO_SEEN_KEY } from './KemasClient';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

const strand = getCatalog().collections[0].strand;
const start = () => useBuilder.getState().dispatch({ type: 'start', mode: 'single', source: { kind: 'nol' }, strand });

beforeEach(() => {
  sessionStorage.clear();
  useBuilder.setState({ ...initialState });
  push.mockReset();
  replace.mockReset();
});
afterEach(() => vi.useRealTimers());

test('kunjungan pertama memutar video tanpa suara dengan teks dan tombol lewati', () => {
  start();
  render(<KemasClient />);
  const video = screen.getByTestId('video-kemas') as HTMLVideoElement;
  expect(video).toHaveAttribute('src', '/video/kemas.mp4');
  expect(video.muted).toBe(true);
  expect(video).toHaveAttribute('playsinline');
  expect(screen.getByText('Gelangmu sedang dikemas dengan cinta…')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lewati' })).toBeInTheDocument();
});

test('video selesai membuka /siap dan menandai sudah ditonton', () => {
  start();
  render(<KemasClient />);
  fireEvent.ended(screen.getByTestId('video-kemas'));
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(sessionStorage.getItem(VIDEO_SEEN_KEY)).toBe('1');
});

test('tombol Lewati membuka /siap', async () => {
  start();
  render(<KemasClient />);
  await userEvent.click(screen.getByRole('button', { name: 'Lewati' }));
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(sessionStorage.getItem(VIDEO_SEEN_KEY)).toBe('1');
});

test('video gagal dimuat tetap lanjut ke /siap', () => {
  start();
  render(<KemasClient />);
  fireEvent.error(screen.getByTestId('video-kemas'));
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('item berikutnya dalam kunjungan yang sama: transisi pita singkat, bukan video', () => {
  vi.useFakeTimers();
  sessionStorage.setItem(VIDEO_SEEN_KEY, '1');
  start();
  render(<KemasClient />);
  expect(screen.queryByTestId('video-kemas')).not.toBeInTheDocument();
  expect(screen.getByText('Gelangmu sedang dikemas dengan cinta…')).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalledWith('/siap');
  act(() => vi.advanceTimersByTime(1600));
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('tanpa gelang mengarahkan ke /rakit', () => {
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/rakit');
  expect(screen.queryByTestId('video-kemas')).not.toBeInTheDocument();
});

test('gelang customer ditumpuk di video dan rebah di meja di awal', () => {
  start();
  render(<KemasClient />);
  const ring = screen.getByTestId('gelang-ikut-tangan');
  expect(ring.querySelectorAll('img').length).toBe(strand.items.length);
  expect(screen.getByTestId('gelang-3d').style.transform).toContain('rotateX(72deg)');
});
