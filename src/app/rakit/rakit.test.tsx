import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { getCatalog } from '@/catalog';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import { lengthStatus } from '@/bracelet/length';
import CordPicker from '@/components/CordPicker';
import RakitPage from './page';
import TaliClient from './tali/TaliClient';
import InspirasiClient from './inspirasi/InspirasiClient';
import BantuClient from './bantu/BantuClient';

const push = vi.fn();
const replace = vi.fn();
let params = new URLSearchParams();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => params,
}));

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  params = new URLSearchParams();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

test('/rakit: inspirasi adalah tombol utama', () => {
  render(<RakitPage />);
  const links = within(screen.getByRole('main')).getAllByRole('link');
  expect(links).toHaveLength(3);
  expect(links[0]).toHaveAccessibleName('Mulai dari inspirasi');
  expect(links[0]).toHaveAttribute('href', '/rakit/inspirasi');
  expect(screen.getByRole('link', { name: 'Bantu aku pilih' })).toHaveAttribute('href', '/rakit/tali?next=/rakit/bantu');
  expect(screen.getByRole('link', { name: 'Rakit dari nol' })).toHaveAttribute('href', '/rakit/tali?next=/rakit/editor&from=nol');
});

test('/rakit: tiap pilihan menjelaskan bedanya', () => {
  render(<RakitPage />);
  expect(screen.getByRole('link', { name: 'Mulai dari inspirasi' })).toHaveAccessibleDescription('Pilih desain jadi, lalu ubah warna atau tambah hiasan.');
  expect(screen.getByRole('link', { name: 'Bantu aku pilih' })).toHaveAccessibleDescription('Pilih gaya, warna favorit, dan nama. Usulan desainnya langsung muncul.');
  expect(screen.getByRole('link', { name: 'Rakit dari nol' })).toHaveAccessibleDescription('Mulai dari gelang polos, atur manik dan hiasan sendiri.');
});

test('/rakit/tali: Lanjut nonaktif sampai tali dan ukuran dipilih', async () => {
  const user = userEvent.setup();
  render(<TaliClient />);
  const lanjut = screen.getByRole('button', { name: 'Lanjut' });
  expect(lanjut).toBeDisabled();
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  expect(lanjut).toBeDisabled();
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  expect(lanjut).toBeEnabled();
});

test('/rakit/tali: Lanjut nonaktif menyebut apa yang belum dipilih', async () => {
  const user = userEvent.setup();
  render(<TaliClient />);
  const lanjut = screen.getByRole('button', { name: 'Lanjut' });
  expect(lanjut).toHaveAccessibleDescription('Pilih tali dan ukuran pergelangan dulu.');
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  expect(lanjut).toHaveAccessibleDescription('Pilih ukuran pergelangan dulu.');
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  expect(lanjut).not.toHaveAccessibleDescription();
});

test('/rakit/tali: tali habis tidak bisa dipilih', async () => {
  const user = userEvent.setup();
  const base = getCatalog();
  const catalog = { ...base, cords: base.cords.map(c => (c.id === 'benang' ? { ...c, available: false } : c)) };
  const onChange = vi.fn();
  render(<CordPicker value={{}} onChange={onChange} catalog={catalog} />);
  const habis = screen.getByRole('button', { name: /Tali benang/ });
  expect(habis).toHaveAttribute('aria-disabled', 'true');
  await user.click(habis);
  expect(onChange).not.toHaveBeenCalled();
});

test('/rakit/tali: cara ukur membuka lembar bawah dengan 3 langkah', async () => {
  const user = userEvent.setup();
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: 'cara ukur pakai benang' }));
  const dialog = screen.getByRole('dialog');
  expect(dialog.querySelectorAll('li')).toHaveLength(3);
  await user.click(screen.getByRole('button', { name: 'Tutup' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('/rakit/tali: from=nol memulai gelang dan menuju editor dengan pilihan', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=nol');
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  const s = useBuilder.getState();
  expect(s.mode).toBe('single');
  expect(s.source).toEqual({ kind: 'nol' });
  expect(s.strands[0].cordId).toBe('senar');
  expect(s.strands[0].items.length).toBeGreaterThan(0);
  expect(push).toHaveBeenCalledWith('/rakit/editor?cord=senar&wrist=16');
});

test('/rakit/tali: from=nol bisa memilih model gelang, bawaannya penuh manik', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=nol');
  render(<TaliClient />);
  const models = within(screen.getByRole('group', { name: 'Model gelang' }));
  expect(models.getByRole('button', { name: /Penuh manik/ })).toHaveAttribute('aria-pressed', 'true');
  await user.click(models.getByRole('button', { name: /Satu blok/ }));
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  const strand = useBuilder.getState().strands[0];
  expect(strand.items.some(i => i.beadId === 'tali')).toBe(true);
  expect(strand.items.some(i => i.beadId !== 'tali')).toBe(true);
  expect(lengthStatus(strand, getCatalog()).state).toBe('pas');
});

test('/rakit/tali: model gelang cuma ada di Rakit dari nol', () => {
  params = new URLSearchParams('next=/rakit/bantu');
  render(<TaliClient />);
  expect(screen.queryByRole('group', { name: 'Model gelang' })).not.toBeInTheDocument();
});

test('/rakit/tali: kembali dari editor lalu ganti model, hiasan tetap ada', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=nol');
  const first = render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  act(() => useBuilder.getState().dispatch({ type: 'placeHiasan', beadId: 'ikan', atIndex: 3 }));
  first.unmount();
  render(<TaliClient />);
  const models = within(screen.getByRole('group', { name: 'Model gelang' }));
  expect(models.getByRole('button', { name: /Penuh manik/ })).toHaveAttribute('aria-pressed', 'true');
  await user.click(models.getByRole('button', { name: /Tiga titik/ }));
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  const strand = useBuilder.getState().strands[0];
  expect(strand.items.some(i => i.beadId === 'tali')).toBe(true);
  expect(strand.items.some(i => i.beadId === 'ikan')).toBe(true);
  expect(lengthStatus(strand, getCatalog()).state).toBe('pas');
});

test('/rakit/tali: next dengan query memakai &, dan next asing ditolak', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams([['next', '/rakit/bantu?x=1']]);
  const { unmount } = render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  expect(push).toHaveBeenLastCalledWith('/rakit/bantu?x=1&cord=senar&wrist=16');
  expect(useBuilder.getState().strands).toHaveLength(0);
  unmount();
  params = new URLSearchParams([['next', 'https://evil.example']]);
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  expect(push).toHaveBeenLastCalledWith('/rakit/editor?cord=senar&wrist=16');
});

test('/rakit/bantu: tanpa pilihan tali dialihkan ke tali', async () => {
  render(<BantuClient />);
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/rakit/tali?next=/rakit/bantu'));
});

test('/rakit/bantu: menampilkan 3 usulan setelah menjawab', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16');
  render(<BantuClient />);
  expect(replace).not.toHaveBeenCalled();
  const lihat = screen.getByRole('button', { name: 'Lihat usulan' });
  expect(lihat).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Kalem' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  expect(lihat).toBeEnabled();
  await user.click(lihat);
  expect(screen.getAllByRole('button', { name: 'Pakai desain ini' })).toHaveLength(3);
});

test('/rakit/bantu: vibe Couple memulai mode couple lalu ke editor', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16');
  render(<BantuClient />);
  await user.click(screen.getByRole('button', { name: 'Couple' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  await user.click(screen.getAllByRole('button', { name: 'Pakai desain ini' })[0]);
  const s = useBuilder.getState();
  expect(s.mode).toBe('couple');
  expect(s.source).toEqual({ kind: 'bantu' });
  expect(push).toHaveBeenCalledWith('/rakit/editor');
});

test('/rakit/bantu: Kalem memakai mode single', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16');
  render(<BantuClient />);
  await user.click(screen.getByRole('button', { name: 'Kalem' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  await user.click(screen.getAllByRole('button', { name: 'Pakai desain ini' })[1]);
  expect(useBuilder.getState().mode).toBe('single');
});

test('/rakit/tali: from=nol&mode=couple memulai mode couple', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=nol&mode=couple');
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  expect(useBuilder.getState().mode).toBe('couple');
  expect(push).toHaveBeenCalledWith('/rakit/editor?cord=senar&wrist=16');
});

test('/rakit/bantu: mode=couple memilih vibe Couple dan selalu mulai couple', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16&mode=couple');
  render(<BantuClient />);
  expect(screen.getByRole('button', { name: 'Couple' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: 'Kalem' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  await user.click(screen.getAllByRole('button', { name: 'Pakai desain ini' })[0]);
  expect(useBuilder.getState().mode).toBe('couple');
});

test('/rakit/bantu: mode=couple tanpa tali dialihkan dengan mode terbawa', async () => {
  params = new URLSearchParams('mode=couple');
  render(<BantuClient />);
  await waitFor(() =>
    expect(replace).toHaveBeenCalledWith('/rakit/tali?next=' + encodeURIComponent('/rakit/bantu?mode=couple')),
  );
});

test('/rakit/tali: kembali dari editor lalu Lanjut tidak menghapus desain from=nol', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=nol');
  const pick = async (wrist: string) => {
    await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
    await user.click(screen.getByRole('button', { name: wrist }));
    await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  };
  const first = render(<TaliClient />);
  await pick('16 cm');
  act(() => useBuilder.getState().dispatch({ type: 'placeHiasan', beadId: 'ikan', atIndex: 3 }));
  const ikan = useBuilder.getState().strands[0].items.find(i => i.beadId === 'ikan')!;
  first.unmount();
  render(<TaliClient />);
  await pick('18 cm');
  const s = useBuilder.getState();
  expect(s.strands[0].items.find(i => i.beadId === 'ikan')?.uid).toBe(ikan.uid);
  expect(s.strands[0].wristCm).toBe(18);
  expect(lengthStatus(s.strands[0], getCatalog()).state).toBe('pas');
  expect(s.history.length).toBeGreaterThan(0); // perubahan ukuran bisa di-undo
  expect(push).toHaveBeenLastCalledWith('/rakit/editor?cord=senar&wrist=18');
});

test('/rakit/tali: couple from=nol menerapkan ukuran ke gelang aktif', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=nol&mode=couple');
  const first = render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '16 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  act(() => useBuilder.getState().dispatch({ type: 'makePartner' }));
  first.unmount();
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali senar elastis/ }));
  await user.click(screen.getByRole('button', { name: '17 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  const s = useBuilder.getState();
  expect(s.strands).toHaveLength(2);
  expect(s.strands.map(x => x.wristCm)).toEqual([16, 17]);
});

test('CordPicker: Ukuran lain menerima koma desimal', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<CordPicker value={{ cordId: 'senar' }} onChange={onChange} />);
  expect(screen.queryByLabelText('Ukuran pergelangan (cm)')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Ukuran lain' }));
  expect(screen.getByRole('button', { name: 'Ukuran lain' })).toHaveAttribute('aria-pressed', 'true');
  await user.type(screen.getByLabelText('Ukuran pergelangan (cm)'), '15,5');
  expect(onChange).toHaveBeenLastCalledWith({ cordId: 'senar', wristCm: 15.5 });
  await user.tab();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('CordPicker: Ukuran lain di luar rentang menampilkan galat tanpa onChange', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<CordPicker value={{}} onChange={onChange} />);
  await user.click(screen.getByRole('button', { name: 'Ukuran lain' }));
  const input = screen.getByLabelText('Ukuran pergelangan (cm)');
  await user.type(input, '25');
  await user.tab();
  expect(screen.getByRole('alert')).toHaveTextContent('Ukuran 12–22 cm');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(onChange).not.toHaveBeenCalled();
});

test('CordPicker: Ukuran lain dibulatkan ke langkah katalog dan nilai bukan pilihan terbuka otomatis', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const { unmount } = render(<CordPicker value={{}} onChange={onChange} />);
  await user.click(screen.getByRole('button', { name: 'Ukuran lain' }));
  await user.type(screen.getByLabelText('Ukuran pergelangan (cm)'), '15.4');
  expect(onChange).toHaveBeenLastCalledWith({ wristCm: 15.5 });
  unmount();
  render(<CordPicker value={{ wristCm: 15.5 }} onChange={onChange} />);
  expect(screen.getByLabelText('Ukuran pergelangan (cm)')).toHaveValue('15,5');
  expect(screen.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'false');
});

test('/rakit/bantu: menerima ukuran di dalam rentang katalog', () => {
  params = new URLSearchParams('cord=senar&wrist=15.5');
  render(<BantuClient />);
  expect(replace).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Lihat usulan' })).toBeInTheDocument();
});

test('/rakit/bantu: ukuran di luar rentang atau di luar langkah dialihkan', async () => {
  params = new URLSearchParams('cord=senar&wrist=25');
  const { unmount } = render(<BantuClient />);
  await waitFor(() => expect(replace).toHaveBeenCalled());
  unmount();
  replace.mockReset();
  params = new URLSearchParams('cord=senar&wrist=15.3');
  render(<BantuClient />);
  await waitFor(() => expect(replace).toHaveBeenCalled());
});

test('/rakit/bantu: usulan disembunyikan saat jawaban berubah', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16');
  render(<BantuClient />);
  await user.click(screen.getByRole('button', { name: 'Kalem' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  expect(screen.getAllByRole('button', { name: 'Pakai desain ini' })).toHaveLength(3);
  await user.click(screen.getByRole('button', { name: 'Couple' }));
  expect(screen.queryByRole('button', { name: 'Pakai desain ini' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  await user.click(screen.getByRole('button', { name: 'Mint' }));
  expect(screen.queryByRole('button', { name: 'Pakai desain ini' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  await user.type(screen.getByLabelText(/Nama atau inisial/), 'A');
  expect(screen.queryByRole('button', { name: 'Pakai desain ini' })).not.toBeInTheDocument();
});

test('/rakit/bantu: nama yang tidak bisa dipakai diberi catatan, usulan tetap tampil', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16');
  render(<BantuClient />);
  const input = screen.getByLabelText(/Nama atau inisial/);
  expect(input).toHaveAttribute('maxLength', '12');
  await user.click(screen.getByRole('button', { name: 'Kalem' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  await user.type(input, 'Nara❤');
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  expect(screen.getByText('Nama tidak dipakai — Huruf ini belum tersedia: ❤')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Pakai desain ini' })).toHaveLength(3);
  await user.click(screen.getAllByRole('button', { name: 'Pakai desain ini' })[0]);
  expect(useBuilder.getState().strands[0].items.some(i => i.groupId)).toBe(false);
});

test('/rakit/bantu: nama yang valid dipakai tanpa catatan', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('cord=senar&wrist=16');
  render(<BantuClient />);
  await user.click(screen.getByRole('button', { name: 'Kalem' }));
  await user.click(screen.getByRole('button', { name: 'Pink' }));
  await user.type(screen.getByLabelText(/Nama atau inisial/), 'Nara');
  await user.click(screen.getByRole('button', { name: 'Lihat usulan' }));
  expect(screen.queryByText(/Nama tidak dipakai/)).not.toBeInTheDocument();
  await user.click(screen.getAllByRole('button', { name: 'Pakai desain ini' })[0]);
  expect(useBuilder.getState().strands[0].items.filter(i => i.groupId)).toHaveLength(4);
});

test('/rakit/inspirasi: judul dan satu kartu per desain dengan tautan ke tali', () => {
  render(<InspirasiClient />);
  expect(screen.getByRole('heading', { level: 1, name: 'Pilih inspirasimu' })).toBeInTheDocument();
  const catalog = getCatalog();
  const links = screen.getAllByRole('link', { name: /Pakai desain ini/ });
  expect(links.map(a => a.getAttribute('href'))).toEqual(
    catalog.inspirations.map(i => `/rakit/tali?next=/rakit/editor&from=inspirasi&slug=${i.slug}`),
  );
  for (const i of catalog.inspirations) expect(screen.getByRole('heading', { level: 2, name: i.name })).toBeInTheDocument();
  // seluruh kartu bisa ditap: nama desain ada di dalam tautannya
  expect(within(links[0]).getByRole('heading', { level: 2, name: catalog.inspirations[0].name })).toBeInTheDocument();
});

test('/rakit/inspirasi: mode=couple terbawa ke tautan tali', () => {
  params = new URLSearchParams('mode=couple');
  render(<InspirasiClient />);
  expect(screen.getAllByRole('link', { name: /Pakai desain ini/ })[0]).toHaveAttribute(
    'href',
    '/rakit/tali?next=/rakit/editor&from=inspirasi&slug=manis&mode=couple',
  );
});

test('/rakit/tali: from=inspirasi mengisi tali dan ukuran dari desain', () => {
  params = new URLSearchParams('next=/rakit/editor&from=inspirasi&slug=laut');
  render(<TaliClient />);
  expect(screen.getByRole('button', { name: /Tali senar elastis/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
});

test('/rakit/tali: from=inspirasi Lanjut memulai desain inspirasi dengan tali/ukuran pilihan', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=inspirasi&slug=laut');
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: /Tali benang/ }));
  await user.click(screen.getByRole('button', { name: '18 cm' }));
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  const s = useBuilder.getState();
  const laut = getCatalog().inspirations.find(i => i.slug === 'laut')!;
  expect(s.mode).toBe('single');
  expect(s.source).toEqual({ kind: 'inspirasi', slug: 'laut' });
  expect(s.strands).toHaveLength(1);
  expect(s.strands[0].cordId).toBe('benang');
  expect(s.strands[0].wristCm).toBe(18);
  expect(lengthStatus(s.strands[0], getCatalog()).state).toBe('pas');
  expect(s.strands[0].items.some(i => i.beadId === 'ikan')).toBe(true);
  expect(laut.strand.cordId).toBe('senar'); // katalog tidak berubah
  expect(s.history).toEqual([]);
  expect(push).toHaveBeenCalledWith('/rakit/editor?cord=benang&wrist=18');
});

test('/rakit/tali: from=inspirasi&mode=couple memulai mode couple', async () => {
  const user = userEvent.setup();
  params = new URLSearchParams('next=/rakit/editor&from=inspirasi&slug=manis&mode=couple');
  render(<TaliClient />);
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  const s = useBuilder.getState();
  expect(s.mode).toBe('couple');
  expect(s.strands).toHaveLength(1);
  expect(s.source).toEqual({ kind: 'inspirasi', slug: 'manis' });
  expect(push).toHaveBeenCalledWith('/rakit/editor?cord=senar&wrist=16');
});

test('/rakit/tali: slug inspirasi tak dikenal dialihkan ke /rakit/inspirasi', async () => {
  params = new URLSearchParams('next=/rakit/editor&from=inspirasi&slug=tidak-ada');
  const { container } = render(<TaliClient />);
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/rakit/inspirasi'));
  expect(container).toBeEmptyDOMElement();
});
