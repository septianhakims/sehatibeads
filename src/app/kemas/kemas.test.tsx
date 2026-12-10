import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Activity } from 'react';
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

// Next 16 tidak membuang halaman saat pindah halaman: halaman disembunyikan dengan <Activity> dan
// ditampilkan lagi dengan state lamanya. Tes ini meniru itu: sembunyikan, lalu tampilkan lagi.
const kemasIn = (mode: 'visible' | 'hidden') => <Activity mode={mode}><KemasClient /></Activity>;

test('dari /siap kembali lalu Selesai lagi: transisi pita singkat, bukan sisa video yang dipotong', () => {
  vi.useFakeTimers();
  start();
  const { rerender } = render(kemasIn('visible'));
  fireEvent.ended(video()!);
  act(() => vi.advanceTimersByTime(END_PAUSE_MS));
  expect(replace).toHaveBeenCalledWith('/siap');
  replace.mockReset();
  rerender(kemasIn('hidden'));
  rerender(kemasIn('visible'));
  expect(video()).toBeNull();
  act(() => vi.advanceTimersByTime(END_PAUSE_MS));
  expect(replace).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(400));
  expect(replace).toHaveBeenCalledWith('/siap');
});

test('keluar saat video berjalan lalu masuk lagi: video diputar dari awal', async () => {
  start();
  const { rerender } = render(kemasIn('visible'));
  await act(async () => {});
  video()!.currentTime = 3;
  rerender(kemasIn('hidden'));
  play.mockClear();
  rerender(kemasIn('visible'));
  await act(async () => {});
  expect(video()!.currentTime).toBe(0);
  expect(play).toHaveBeenCalled();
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
