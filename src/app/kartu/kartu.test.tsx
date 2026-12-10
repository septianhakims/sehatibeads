import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import { PHOTO_TYPE_ERROR } from '@/card/image';
import CardPreview from '@/components/CardPreview';
import KartuClient from './KartuClient';
import SiapClient from '../siap/SiapClient';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));
const compressImage = vi.hoisted(() => vi.fn());
vi.mock('@/card/image', async orig => ({ ...(await orig<typeof import('@/card/image')>()), compressImage }));

const strand = getCatalog().collections[0].strand;
const card = () => useBuilder.getState().card;
const startSingle = () => useBuilder.getState().dispatch({ type: 'start', mode: 'single', source: { kind: 'nol' }, strand });
const startCouple = () => {
  startSingle();
  useBuilder.setState({ mode: 'couple', strands: [strand, strand] });
};
const photo = (type = 'image/jpeg', name = 'a.jpg') => new File(['x'], name, { type });
const setup = () => userEvent.setup({ applyAccept: false });

beforeEach(() => {
  push.mockReset(); replace.mockReset(); compressImage.mockReset();
  sessionStorage.clear();
  useBuilder.setState(initialState);
  URL.createObjectURL = vi.fn(() => 'blob:foto-1');
  URL.revokeObjectURL = vi.fn();
});

test('file HEIC menampilkan pesan', async () => {
  const user = setup();
  startSingle();
  render(<KartuClient />);
  await user.click(screen.getByRole('button', { name: 'Kartu foto' }));
  await user.upload(screen.getByLabelText('Unggah foto'), photo('image/heic', 'a.heic'));
  expect(screen.getByRole('alert')).toHaveTextContent(PHOTO_TYPE_ERROR);
  expect(compressImage).not.toHaveBeenCalled();
  expect(card().photoUrl).toBeUndefined();
});

test('teks kartu dibatasi 24 karakter', async () => {
  const user = setup();
  startSingle();
  render(<KartuClient />);
  expect(screen.queryByLabelText('Tulisan di kartu')).not.toBeInTheDocument(); // kartu biasa: desain bawaan
  await user.click(screen.getByRole('button', { name: 'Kartu foto' }));
  await user.type(screen.getByLabelText('Tulisan di kartu'), 'a'.repeat(30));
  expect(screen.getByLabelText('Tulisan di kartu')).toHaveValue('a'.repeat(24));
  expect(card().text).toHaveLength(24);
});

test('kartu biasa: video kemas diunduh lebih dulu selagi di langkah kartu', () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response('')));
  vi.stubGlobal('fetch', fetchMock);
  startSingle();
  render(<KartuClient />);
  expect(fetchMock).toHaveBeenCalledWith('/kemas/kemas.mp4');
  vi.unstubAllGlobals();
});

test('kartu biasa tidak meminta foto', async () => {
  const user = setup();
  startSingle();
  render(<KartuClient />);
  expect(screen.queryByLabelText('Unggah foto')).not.toBeInTheDocument();
  const done = screen.getByRole('button', { name: 'Selesai' });
  expect(done).toBeEnabled();
  await user.click(done);
  expect(push).toHaveBeenCalledWith('/kemas');
});

test('kartu foto: Selesai langsung ke /siap (belum ada animasi kemas untuk kartu foto)', async () => {
  const user = setup();
  startSingle();
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto', photoUrl: 'blob:x', crop: { x: 0, y: 0, zoom: 1 } } });
  render(<KartuClient />);
  await user.click(screen.getByRole('button', { name: 'Selesai' }));
  expect(push).toHaveBeenCalledWith('/siap');
  expect(push).not.toHaveBeenCalledWith('/kemas');
});

test('unggah foto: dikompres, disimpan, URL lama dilepas', async () => {
  const user = setup();
  startSingle();
  compressImage.mockResolvedValue(new Blob(['y'], { type: 'image/jpeg' }));
  render(<KartuClient />);
  await user.click(screen.getByRole('button', { name: 'Kartu foto' }));
  expect(screen.getByRole('button', { name: 'Selesai' })).toBeDisabled();
  await user.upload(screen.getByLabelText('Unggah foto'), photo());
  expect(await screen.findByLabelText('Zoom')).toBeInTheDocument();
  expect(card()).toMatchObject({ kind: 'foto', photoUrl: 'blob:foto-1', crop: { x: 0, y: 0, zoom: 1 } });
  expect(screen.getByRole('button', { name: 'Selesai' })).toBeEnabled();
  URL.createObjectURL = vi.fn(() => 'blob:foto-2');
  await user.upload(screen.getByLabelText('Ganti foto'), photo());
  await screen.findByLabelText('Zoom');
  expect(card().photoUrl).toBe('blob:foto-2');
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:foto-1');
});

test('input unggah nonaktif selama foto diproses', async () => {
  const user = setup();
  startSingle();
  let done!: (b: Blob) => void;
  compressImage.mockReturnValue(new Promise<Blob>(r => { done = r; }));
  render(<KartuClient />);
  await user.click(screen.getByRole('button', { name: 'Kartu foto' }));
  await user.upload(screen.getByLabelText('Unggah foto'), photo());
  expect(screen.getByRole('status')).toHaveTextContent('Memproses foto');
  expect(screen.getByLabelText('Unggah foto')).toBeDisabled();
  await act(async () => { done(new Blob(['y'], { type: 'image/jpeg' })); });
  expect(screen.getByLabelText('Ganti foto')).toBeEnabled();
});

test('kompresi gagal menampilkan pesan', async () => {
  const user = setup();
  startSingle();
  compressImage.mockRejectedValue(new Error('x'));
  render(<KartuClient />);
  await user.click(screen.getByRole('button', { name: 'Kartu foto' }));
  await user.upload(screen.getByLabelText('Unggah foto'), photo());
  expect(await screen.findByRole('alert')).toHaveTextContent('Foto gagal diproses, coba foto lain');
  expect(card().photoUrl).toBeUndefined();
});

test('slider zoom menyimpan crop dan panah menggeser', async () => {
  const user = setup();
  startSingle();
  useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'foto', photoUrl: 'blob:x', crop: { x: 0, y: 0, zoom: 1 } } });
  render(<KartuClient />);
  const zoom = screen.getByLabelText('Zoom');
  expect(zoom).toHaveAttribute('min', '1');
  expect(zoom).toHaveAttribute('max', '3');
  expect(zoom).toHaveAttribute('step', '0.1');
  fireEvent.change(zoom, { target: { value: '2' } });
  expect(card().crop).toEqual({ x: 0, y: 0, zoom: 2 });
  const area = screen.getByRole('group', { name: 'Geser foto' });
  area.focus();
  await user.keyboard('{ArrowRight}');
  expect(card().crop!.x).toBeGreaterThan(0);
  for (let i = 0; i < 40; i++) await user.keyboard('{ArrowRight}');
  expect(card().crop!.x).toBeLessThanOrEqual(0.5);
});

test('kartu foto tanpa foto meminta unggah, bukan unggah ulang', async () => {
  const user = setup();
  startSingle();
  render(<KartuClient />);
  await user.click(screen.getByRole('button', { name: 'Kartu foto' }));
  expect(screen.getByText('Unggah fotomu')).toBeInTheDocument();
  expect(screen.queryByText('Foto perlu diunggah ulang')).not.toBeInTheDocument();
});

test('foto gagal dimuat menampilkan placeholder', () => {
  render(<CardPreview strands={[strand]} card={{ kind: 'foto', photoUrl: 'blob:mati' }} />);
  const img = document.querySelector('img[src="blob:mati"]')!;
  fireEvent.error(img);
  expect(screen.getByText('Foto perlu diunggah ulang')).toBeInTheDocument();
  expect(document.querySelector('img[src="blob:mati"]')).toBeNull();
});

test('CardPreview memakai geser yang sama dengan pemotong foto', () => {
  render(<CardPreview strands={[strand]} card={{ kind: 'foto', photoUrl: 'blob:x', crop: { x: 0.25, y: 0, zoom: 1 } }} scale={5} />);
  const img = document.querySelector('img[src="blob:x"]') as HTMLImageElement;
  Object.defineProperty(img, 'naturalWidth', { configurable: true, value: 2000 });
  Object.defineProperty(img, 'naturalHeight', { configurable: true, value: 1000 });
  fireEvent.load(img);
  // diameter foto 40 mm x 5 = 200 px; lanskap 2:1 menutupi 400 x 200, geser 0,25 diameter = 50 px
  expect(img.style.width).toBe('400px');
  expect(img.style.height).toBe('200px');
  expect(img.style.transform).toMatch(/^translate\(-50%, -50%\) translate\(50px(, 0px)?\) scale\(1\)$/);
});

test('kartu biasa: desain bawaan, couple dua gelang menggantung di takik, tanpa tulisan custom', () => {
  render(<CardPreview strands={[strand, strand]} card={{ kind: 'biasa', text: 'Raka' }} />);
  const card = screen.getByRole('img', { name: 'Pratinjau kartu' });
  expect(card.querySelector('img[src="/kartu/kartu-biasa.webp"]')).toBeInTheDocument();
  const draped = screen.getAllByTestId('draped-strand');
  expect(draped).toHaveLength(2);
  // separuh gelang di depan, semua manik di antara dua takik
  const width = parseFloat(card.style.width);
  for (const d of draped) {
    const beads = [...d.querySelectorAll('img')];
    expect(beads.length).toBeGreaterThan(strand.items.length / 2 - 3);
    expect(beads.length).toBeLessThan(strand.items.length / 2 + 3);
    for (const b of beads) {
      expect(parseFloat(b.style.left)).toBeGreaterThan(0);
      expect(parseFloat(b.style.left)).toBeLessThan(width);
    }
  }
  expect(screen.queryByText('Raka')).not.toBeInTheDocument();
  expect(screen.queryByRole('group', { name: 'Pratinjau gelang' })).not.toBeInTheDocument();
});

test('kartu biasa: gelang bertali menggambar talinya, tanpa gambar untuk tali kosong', () => {
  const bertali = { ...strand, items: strand.items.map((it, i) => (i % 3 === 1 ? { ...it, beadId: 'tali' } : it)) };
  render(<CardPreview strands={[bertali]} card={{ kind: 'biasa' }} />);
  const [d] = screen.getAllByTestId('draped-strand');
  expect(d.querySelector('[data-testid="tali-kartu"]')).toBeInTheDocument();
  expect([...d.querySelectorAll('img')].every(b => b.getAttribute('src') !== '')).toBe(true);
});

test('kartu biasa: gelang penuh manik tidak menggambar tali terpisah', () => {
  render(<CardPreview strands={[strand]} card={{ kind: 'biasa' }} />);
  expect(screen.queryByTestId('tali-kartu')).not.toBeInTheDocument();
});

test('strand kosong mengarahkan ke /rakit', () => {
  render(<KartuClient />);
  expect(replace).toHaveBeenCalledWith('/rakit');
  expect(screen.queryByRole('button', { name: 'Selesai' })).not.toBeInTheDocument();
});

test('/siap menampilkan ringkasan', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline'))); // link pendek gagal: tombol pakai link panjang
  startCouple();
  act(() => useBuilder.getState().dispatch({ type: 'setCard', card: { kind: 'biasa' } }));
  render(<SiapClient />);
  expect(screen.getByRole('heading', { name: 'Desainmu siap' })).toBeInTheDocument();
  expect(screen.getAllByText(/16 cm/)).toHaveLength(2);
  expect(screen.getAllByText(/\d+ manik/)).toHaveLength(2);
  expect(screen.getByText(/Kartu biasa/)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Pratinjau kartu' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Ubah desain' })).toHaveAttribute('href', '/rakit/editor');
  expect(await screen.findByRole('link', { name: 'Kirim desain ke WhatsApp' })).toBeInTheDocument();
  vi.unstubAllGlobals();
});

test('/siap tanpa strand mengarahkan ke /rakit', () => {
  render(<SiapClient />);
  expect(replace).toHaveBeenCalledWith('/rakit');
});

test('cincin menutupi bagian bawah foto dan tergantung dengan tali', () => {
  render(<CardPreview strands={[strand, strand]} card={{ kind: 'foto', photoUrl: 'blob:x', text: 'a'.repeat(24) }} />);
  const photoTop = parseFloat((document.querySelector('img[src="blob:x"]')!.parentElement as HTMLElement).style.top);
  const rings = screen.getAllByTestId('ring');
  for (const r of rings) expect(parseFloat(r.style.top)).toBeGreaterThan(photoTop);
  const caption = screen.getByText('a'.repeat(24));
  const bottom = (r: HTMLElement) => parseFloat(r.style.top) + parseFloat((r.firstElementChild as HTMLElement).style.height);
  for (const r of rings) expect(parseFloat(caption.style.top)).toBeGreaterThanOrEqual(bottom(r));
  expect(screen.getByTestId('hang-cord').querySelectorAll('line')).toHaveLength(2);
});
