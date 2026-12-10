import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { layoutRing } from '@/bracelet/layout';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import CollectionCard from '@/components/CollectionCard';
import EditorClient from './EditorClient';

// Harga asli belum ada (HARGA.model null di production); tes memakai harga contoh pemilik.
vi.mock('@/order/harga', () => ({
  HARGA: { model: { penuh: 10000, blok: 10000, titik: 10000, jarak: 10000 }, hiasan: 3000, kartuFoto: 0 },
}));

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

// three.js tidak bisa jalan di jsdom: gelang 3D diganti tiruan yang menampilkan jumlah maniknya.
vi.mock('@/pack3d/BraceletScene', () => ({
  BraceletScene: ({ strand }: { strand: { items: unknown[] } }) => <div data-testid="gelang-3d">{strand.items.length} manik</div>,
}));

function startEmpty() {
  useBuilder.getState().dispatch({
    type: 'start', mode: 'single', source: { kind: 'nol' },
    strand: { cordId: 'senar', wristCm: 16, items: [] },
  });
}
const ring = () => within(screen.getByRole('group', { name: 'Pratinjau gelang' }));
const tray = () => within(screen.getByRole('region', { name: 'Baki manik' }));
const items = () => useBuilder.getState().strands[0].items;

async function applyPink(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /Isi pola/ }));
  const dialog = screen.getByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: 'Pink' }));
  await user.click(within(dialog).getByRole('button', { name: 'Mutiara' }));
  await user.click(within(dialog).getByRole('button', { name: /Selang-seling/ }));
  await user.click(within(dialog).getByRole('button', { name: 'Pakai' }));
}
async function gotoHiasan(user: ReturnType<typeof userEvent.setup>, filter: string) {
  await user.click(screen.getByRole('tab', { name: 'Hiasan' }));
  await user.click(screen.getByRole('button', { name: filter }));
}

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});
afterEach(() => { vi.useRealTimers(); });

test('Lanjut nonaktif saat kurang dan aktif setelah Isi pola', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeDisabled();
  await applyPink(user);
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
  expect(screen.getByText(/terisi \d+,\d \/ 17 cm/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('mengetik nama dengan karakter tak tersedia menampilkan toast', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  const before = items().length;
  await user.click(screen.getByRole('tab', { name: 'Hiasan' }));
  await user.click(screen.getByRole('button', { name: 'Ketik nama' }));
  await user.type(screen.getByLabelText('Nama atau kata'), 'Nara❤');
  await user.click(screen.getByRole('button', { name: 'Masukkan' }));
  expect(screen.getByRole('status')).toHaveTextContent('Huruf ini belum tersedia: ❤');
  expect(items()).toHaveLength(before);
});

test('manik habis di baki tidak bisa dipilih', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  const rose = screen.getByRole('button', { name: 'Rose' });
  expect(rose).toHaveAttribute('aria-disabled', 'true');
  expect(rose).toHaveTextContent('habis');
  await user.click(rose);
  expect(items()).toHaveLength(0);
});

test('Undo mengembalikan gelang', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await gotoHiasan(user, 'Bentuk');
  await user.click(screen.getByRole('button', { name: 'Ikan' }));
  expect(ring().getByRole('button', { name: 'Ikan' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /Undo/ }));
  expect(ring().queryByRole('button', { name: 'Ikan' })).not.toBeInTheDocument();
});

test('marks collection with unavailable bead', () => {
  const catalog = getCatalog();
  const cloud = catalog.collections.find(c => c.slug === 'cloud')!;
  const peony = catalog.collections.find(c => c.slug === 'peony')!;
  const { unmount } = render(<CollectionCard design={cloud} catalog={catalog} />);
  expect(screen.getByText('sementara habis')).toBeInTheDocument();
  unmount();
  render(<CollectionCard design={peony} catalog={catalog} />);
  expect(screen.queryByText('sementara habis')).not.toBeInTheDocument();
});

test('pesanan koleksi tidak bisa diedit: editor mengalihkan ke halaman produk', () => {
  useBuilder.getState().dispatch({
    type: 'start', mode: 'single', source: { kind: 'koleksi', slug: 'peony' },
    strand: getCatalog().collections[0].strand,
  });
  const { container } = render(<EditorClient />);
  expect(replace).toHaveBeenCalledWith('/koleksi/peony');
  expect(replace).not.toHaveBeenCalledWith('/rakit');
  expect(container).toBeEmptyDOMElement();
});

test('tanpa gelang tersimpan, editor mengalihkan ke /rakit', () => {
  render(<EditorClient />);
  expect(replace).toHaveBeenCalledWith('/rakit');
});

test('pilih manik dasar di gelang lalu tap baki mengganti manik itu dan pilihan pindah ke manik berikutnya', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  const before = items();
  expect(before[2].beadId).toBe('pink');
  const beads = ring().getAllByRole('button', { name: 'Pink' });
  await user.click(beads[1]); // indeks 2 (Pink di 0, 2, 4, ...)
  expect(beads[1].querySelector('img')).toHaveClass('outline');
  await user.click(tray().getByRole('button', { name: 'Biru' }));
  expect(items()[2].uid).toBe(before[2].uid);
  expect(items()[2].beadId).toBe('biru');
  expect(items()).toHaveLength(before.length);
  // pilihan maju ke indeks 3 (Mutiara), jadi tap berikutnya mewarnai manik itu
  expect(ring().getByRole('button', { name: 'Biru' }).querySelector('img')).not.toHaveClass('outline');
  await user.click(tray().getByRole('button', { name: 'Mint' }));
  expect(items()[3].uid).toBe(before[3].uid);
  expect(items()[3].beadId).toBe('mint');
  // tap manik terpilih lagi di gelang membatalkan pilihan
  const sel = ring().getAllByRole('button', { name: 'Pink' })[1]; // indeks 4 (Pink di 0, 4, 6, ...)
  expect(sel.querySelector('img')).toHaveClass('outline');
  await user.click(sel);
  expect(sel.querySelector('img')).not.toHaveClass('outline');
});

test('tap warna berulang tanpa memilih mewarnai seluruh gelang dari manik pertama (bug setengah pink)', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  const before = items();
  const lilac = tray().getByRole('button', { name: 'Lilac' });
  await user.click(lilac);
  expect(items()[0].uid).toBe(before[0].uid);
  expect(items()[0].beadId).toBe('lilac');
  for (let k = 1; k < before.length; k++) await user.click(lilac);
  expect(items()).toHaveLength(before.length);
  expect(items().map(i => i.uid)).toEqual(before.map(i => i.uid));
  expect(items().every(i => i.beadId === 'lilac')).toBe(true);
});

test('kuas melewati hiasan: hiasan tetap di tempat, semua manik dasar terwarnai', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  act(() => { useBuilder.getState().dispatch({ type: 'placeHiasan', beadId: 'hati', atIndex: 3 }); });
  const before = items();
  const hati = before.findIndex(i => i.beadId === 'hati');
  expect(hati).toBeGreaterThanOrEqual(0);
  const baseCount = before.filter(i => i.beadId !== 'hati').length;
  const lilac = tray().getByRole('button', { name: 'Lilac' });
  for (let k = 0; k < baseCount; k++) await user.click(lilac);
  expect(items()[hati]).toEqual(before[hati]);
  expect(items().filter(i => i.beadId !== 'hati').every(i => i.beadId === 'lilac')).toBe(true);
});

test('Pindah memakai titik sisip dan Hapus membuang hiasan; Batal membatalkan mode', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await gotoHiasan(user, 'Bentuk');
  await user.click(screen.getByRole('button', { name: 'Ikan' }));
  const idx = () => items().findIndex(i => i.beadId === 'ikan');
  const start = idx();
  expect(start).toBeGreaterThanOrEqual(0);

  await user.click(ring().getByRole('button', { name: 'Ikan' }));
  await user.click(screen.getByRole('button', { name: 'Pindah' }));
  await user.click(screen.getByRole('button', { name: 'Batal' }));
  expect(screen.queryByRole('button', { name: /Sisipkan di posisi/ })).not.toBeInTheDocument();
  expect(idx()).toBe(start);

  await user.click(ring().getByRole('button', { name: 'Ikan' }));
  await user.click(screen.getByRole('button', { name: 'Pindah' }));
  // gap g > posisi sekarang: toIndex = g - 1
  const g = start + 10;
  await user.click(screen.getByRole('button', { name: `Sisipkan di posisi ${g + 1}` }));
  expect(idx()).toBe(g - 1);

  await user.click(ring().getByRole('button', { name: 'Ikan' }));
  await user.click(screen.getByRole('button', { name: 'Hapus' }));
  expect(idx()).toBe(-1);
});

test('toast hilang sendiri setelah 3 detik', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  startEmpty();
  render(<EditorClient />);
  act(() => { useBuilder.setState({ message: 'Yah, manik ini lagi habis.' }); });
  expect(screen.getByRole('status')).toHaveTextContent('Yah, manik ini lagi habis.');
  act(() => { vi.advanceTimersByTime(2900); });
  expect(screen.getByRole('status')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(200); });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(useBuilder.getState().message).toBeUndefined();
});

test('alur lengkap: Isi pola, pasang Ikan, ketik NARA, Lanjut aktif saat pas', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await gotoHiasan(user, 'Bentuk');
  await user.click(screen.getByRole('button', { name: 'Ikan' }));
  await user.click(screen.getByRole('button', { name: 'Ketik nama' }));
  await user.type(screen.getByLabelText('Nama atau kata'), 'NARA');
  await user.click(screen.getByRole('button', { name: 'Masukkan' }));
  const ids = items().map(i => i.beadId);
  expect(ids).toContain('ikan');
  // kata terpusat melintasi sambungan array: dua huruf pertama dipindah ke akhir
  expect(ids.filter(id => id.startsWith('huruf-')).join()).toBe('huruf-r,huruf-a,huruf-n,huruf-a');
  expect(ids.slice(-2)).toEqual(['huruf-n', 'huruf-a']);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
  expect(screen.getByText('pas')).toBeInTheDocument();
});

test('kata di sambungan: Ketik nama terisi kata itu dan tombolnya Ganti', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await user.click(screen.getByRole('tab', { name: 'Hiasan' }));
  await user.click(screen.getByRole('button', { name: 'Ketik nama' }));
  expect(screen.getByLabelText('Nama atau kata')).toHaveValue('');
  await user.type(screen.getByLabelText('Nama atau kata'), 'NARA');
  await user.click(screen.getByRole('button', { name: 'Masukkan' }));
  await user.click(screen.getByRole('button', { name: 'Ketik nama' }));
  const input = screen.getByLabelText('Nama atau kata');
  expect(input).toHaveValue('NARA');
  expect(screen.queryByRole('button', { name: 'Masukkan' })).not.toBeInTheDocument();
  await user.clear(input);
  await user.type(input, 'Bob');
  await user.click(screen.getByRole('button', { name: 'Ganti' }));
  const ids = items().filter(i => i.groupId).map(i => i.beadId);
  expect(ids).toEqual(['huruf-b', 'huruf-b', 'huruf-o']);
  await user.click(screen.getByRole('button', { name: /Undo/ }));
  expect(items().filter(i => i.groupId).map(i => i.beadId)).toEqual(['huruf-r', 'huruf-a', 'huruf-n', 'huruf-a']);
});

test('Lihat 3D: lembar gelang 3D dengan desain yang sedang diedit; nonaktif bila gelang kosong', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  expect(screen.getByRole('button', { name: 'Lihat 3D' })).toBeDisabled();
  await applyPink(user);
  await user.click(screen.getByRole('button', { name: 'Lihat 3D' }));
  const dialog = screen.getByRole('dialog', { name: 'Gelang 3D' });
  expect(await within(dialog).findByTestId('gelang-3d')).toHaveTextContent(`${items().length} manik`);
  await user.click(within(dialog).getByRole('button', { name: 'Tutup' }));
  expect(screen.queryByRole('dialog', { name: 'Gelang 3D' })).not.toBeInTheDocument();
});

test('tap hiasan di baki langsung memasangnya di titik atas gelang dan membuka menunya', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await gotoHiasan(user, 'Bentuk');
  await user.click(tray().getByRole('button', { name: 'Ikan' }));
  expect(ring().getByRole('button', { name: 'Ikan' })).toBeInTheDocument();
  // posisinya di puncak cincin (y layar negatif = atas)
  const ikan = layoutRing(useBuilder.getState().strands[0], getCatalog(), 100).find(p => p.beadId === 'ikan')!;
  expect(ikan.y).toBeLessThan(-95);
  const menu = screen.getByRole('group', { name: 'Menu Ikan' });
  expect(within(menu).getByRole('button', { name: 'Pindah' })).toBeInTheDocument();
});

test('Kosongkan minta konfirmasi dulu', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  const before = items();
  await user.click(screen.getByRole('button', { name: 'Kosongkan' }));
  const dialog = screen.getByRole('dialog', { name: 'Kosongkan gelang?' });
  await user.click(within(dialog).getByRole('button', { name: 'Tutup' }));
  expect(items()).toEqual(before);
  await user.click(screen.getByRole('button', { name: 'Kosongkan' }));
  await user.click(within(screen.getByRole('dialog', { name: 'Kosongkan gelang?' })).getByRole('button', { name: 'Ya, kosongkan' }));
  // kosong = tali polos tanpa manik
  expect(items().every(i => i.beadId === 'tali')).toBe(true);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lanjut' })).toHaveAccessibleDescription('Gelangnya masih kosong. Tambah manik dulu.');
  expect(screen.getByRole('button', { name: 'Lihat 3D' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Kosongkan' })).toBeDisabled();
});

test('Tali kosong di baki Dasar mengganti manik jadi tali', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await user.click(tray().getByRole('button', { name: 'Tali kosong' }));
  expect(items()[0].beadId).toBe('tali');
  expect(ring().getAllByRole('button', { name: 'Tali kosong' })).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
});

test('Isi pola dengan model Satu blok menyisakan tali kosong', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await user.click(screen.getByRole('button', { name: /Isi pola/ }));
  const dialog = within(screen.getByRole('dialog'));
  await user.click(dialog.getByRole('button', { name: /Satu blok/ }));
  await user.click(dialog.getByRole('button', { name: 'Pink' }));
  await user.click(dialog.getByRole('button', { name: 'Mutiara' }));
  await user.click(dialog.getByRole('button', { name: 'Pakai' }));
  expect(items().some(i => i.beadId === 'tali')).toBe(true);
  expect(items().some(i => i.beadId === 'pink')).toBe(true);
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
  // Isi pola berikutnya mulai dari model gelang sekarang.
  await user.click(screen.getByRole('button', { name: /Isi pola/ }));
  expect(within(screen.getByRole('dialog')).getByRole('button', { name: /Satu blok/ })).toHaveAttribute('aria-pressed', 'true');
});

test('Lanjut nonaktif menjelaskan alasannya', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  expect(screen.getByRole('button', { name: 'Lanjut' })).toHaveAccessibleDescription('Gelangnya masih kosong. Tambah manik dulu.');
  act(() => useBuilder.getState().dispatch({
    type: 'start', mode: 'single', source: { kind: 'nol' },
    strand: { cordId: 'senar', wristCm: 16, items: [{ uid: 'p1', beadId: 'pink' }, { uid: 'p2', beadId: 'pink' }] },
  }));
  expect(screen.getByRole('button', { name: 'Lanjut' })).toHaveAccessibleDescription('Panjang gelang belum pas. Isi pola atau tambah manik dulu.');
  await applyPink(user);
  expect(screen.getByRole('button', { name: 'Lanjut' })).not.toHaveAccessibleDescription();
});

test('editor punya judul halaman untuk pembaca layar', () => {
  startEmpty();
  render(<EditorClient />);
  expect(screen.getByRole('heading', { level: 1, name: 'Rakit gelang' })).toBeInTheDocument();
});

test('hiasan bisa ditahan lalu diseret ke bawah gelang', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await gotoHiasan(user, 'Bentuk');
  await user.click(tray().getByRole('button', { name: 'Ikan' }));
  const group = screen.getByRole('group', { name: 'Pratinjau gelang' });
  const btn = ring().getByRole('button', { name: 'Ikan' });
  const x = parseFloat(btn.style.left), y = parseFloat(btn.style.top);
  const c = parseFloat(group.style.width) / 2; // jsdom: kotak di (0,0), pusat = setengah ukuran
  const r = Math.hypot(x - c, y - c);
  fireEvent.pointerDown(group, { clientX: x, clientY: y, pointerId: 1 });
  fireEvent.pointerMove(group, { clientX: c + 5, clientY: c + r, pointerId: 1 });
  fireEvent.pointerUp(group, { clientX: c + 5, clientY: c + r, pointerId: 1 });
  const ikan = layoutRing(useBuilder.getState().strands[0], getCatalog(), 100).find(p => p.beadId === 'ikan')!;
  expect(ikan.y).toBeGreaterThan(95); // sekarang di bawah
  expect(screen.getByRole('group', { name: 'Menu Ikan' })).toBeInTheDocument();
});

test('hiasan yang diseret ke tengah bawah pas di tengah', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  await applyPink(user);
  await gotoHiasan(user, 'Charm');
  await user.click(tray().getByRole('button', { name: 'Hati' }));
  const group = screen.getByRole('group', { name: 'Pratinjau gelang' });
  const btn = ring().getByRole('button', { name: 'Hati' });
  const x = parseFloat(btn.style.left), y = parseFloat(btn.style.top);
  const c = parseFloat(group.style.width) / 2;
  const r = Math.hypot(x - c, y - c);
  fireEvent.pointerDown(group, { clientX: x, clientY: y, pointerId: 1 });
  fireEvent.pointerMove(group, { clientX: c - 2, clientY: c + r, pointerId: 1 }); // sedikit kiri dari tengah
  fireEvent.pointerUp(group, { clientX: c - 2, clientY: c + r, pointerId: 1 });
  const hati = layoutRing(useBuilder.getState().strands[0], getCatalog(), 100).find(p => p.beadId === 'hati')!;
  expect(hati.x).toBeCloseTo(0, 1);
  expect(hati.y).toBeCloseTo(100, 1);
});

test('editor: harga gelang tampil dan ikut berubah saat hiasan ditambah', async () => {
  const user = userEvent.setup();
  startEmpty();
  render(<EditorClient />);
  expect(screen.queryByText('Harga gelang')).not.toBeInTheDocument();
  await applyPink(user);
  expect(screen.getByText('Harga gelang').parentElement).toHaveTextContent('Harga gelangRp10.000');
  act(() => { useBuilder.getState().dispatch({ type: 'placeHiasan', beadId: 'hati', atIndex: 3 }); });
  expect(screen.getByText('Harga gelang').parentElement).toHaveTextContent('Harga gelangRp13.000');
});
