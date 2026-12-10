import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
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

// jsdom tidak memutar video: play() ditiru, dan "selesai"/"gagal" dipicu lewat event video.
const play = vi.hoisted(() => vi.fn<() => Promise<void>>());
const video = () => document.querySelector('video');

const CAPTION = 'Gelangmu sedang dikemas dengan cinta…';
const strand = getCatalog().collections[0].strand;
const start = () => useBuilder.getState().dispatch({ type: 'start', mode: 'single', source: { kind: 'nol' }, strand });
const reduceMotion = (on: boolean) => {
  const base = window.matchMedia('');
  vi.spyOn(window, 'matchMedia').mockImplementation(q => ({ ...base, media: q, matches: on && q.includes('prefers-reduced-motion') }));
};

beforeEach(() => {
  play.mockReset();
  play.mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  sessionStorage.clear();
  useBuilder.setState({ ...initialState });
  push.mockReset();
  replace.mockReset();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('kunjungan pertama: video kemas dengan kartu gelang customer, teks, dan tombol Lewati', async () => {
  start();
  render(<KemasClient />);
  expect(video()).toHaveAttribute('src', '/kemas/kemas.mp4');
  expect(video()!.muted).toBe(true);
  expect(video()).toHaveAttribute('playsinline');
  expect(screen.getAllByTestId('draped-strand')).toHaveLength(1);
  await act(async () => {}); // play() dijalankan setelah render
  expect(play).toHaveBeenCalled();
  expect(screen.getByText(CAPTION)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lewati' })).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalled();
});

test('video selesai: jeda sebentar, lalu /siap dan ditandai sudah dilihat', async () => {
  start();
  render(<KemasClient />);
  vi.useFakeTimers();
  fireEvent.ended(video()!);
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

test('video gagal dimuat: langsung /siap', () => {
  start();
  render(<KemasClient />);
  fireEvent.error(video()!);
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('browser menolak memutar otomatis (mis. mode hemat daya iPhone): langsung /siap', async () => {
  play.mockRejectedValue(new DOMException('ditolak', 'NotAllowedError'));
  start();
  render(<KemasClient />);
  await act(async () => {});
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('play() terputus (mis. efek dijalankan ulang): video tidak dilewati', async () => {
  play.mockRejectedValueOnce(new DOMException('terputus oleh pause()', 'AbortError'));
  start();
  render(<KemasClient />);
  await act(async () => {});
  expect(replace).not.toHaveBeenCalled();
  expect(video()).not.toBeNull();
});

test('couple: kedua gelang ikut masuk pouch', async () => {
  useBuilder.getState().dispatch({ type: 'start', mode: 'couple', source: { kind: 'nol' }, strand, partner: strand });
  render(<KemasClient />);
  expect(screen.getAllByTestId('draped-strand')).toHaveLength(2);
});

test('item berikutnya dalam kunjungan yang sama: transisi pita singkat, bukan video', () => {
  vi.useFakeTimers();
  sessionStorage.setItem(KEMAS_SEEN_KEY, '1');
  start();
  render(<KemasClient />);
  expect(video()).toBeNull();
  expect(screen.getByText(CAPTION)).toBeInTheDocument();
  expect(replace).not.toHaveBeenCalledWith('/siap');
  act(() => vi.advanceTimersByTime(1600));
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('kartu foto: video hanya untuk kartu biasa, langsung /siap', () => {
  start();
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto', photoUrl: 'blob:x' } });
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(video()).toBeNull();
});

test('HP dengan "kurangi gerakan": animasi dilewati, langsung /siap', () => {
  reduceMotion(true);
  start();
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/siap');
  expect(video()).toBeNull();
});

test('tanpa gelang mengarahkan ke /rakit', () => {
  render(<KemasClient />);
  expect(replace).toHaveBeenCalledWith('/rakit');
  expect(video()).toBeNull();
});
