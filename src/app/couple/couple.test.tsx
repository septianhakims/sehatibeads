import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import EditorClient from '@/app/rakit/editor/EditorClient';
import CouplePage from './page';

const push = vi.fn();
const replace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => new URLSearchParams(),
}));

function startCouple() {
  useBuilder.getState().dispatch({
    type: 'start', mode: 'couple', source: { kind: 'nol' },
    strand: { cordId: 'senar', wristCm: 16, items: [] },
  });
  useBuilder.getState().dispatch({ type: 'applyPattern', beadIds: ['pink', 'mutiara'], pattern: 'seling' });
}

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

test('/couple: tiga pintu membawa mode=couple', () => {
  render(<CouplePage />);
  expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  const links = within(screen.getByRole('main')).getAllByRole('link');
  expect(links).toHaveLength(3);
  expect(links[0]).toHaveAccessibleDescription('Pilih desain jadi, lalu ubah warna atau tambah hiasan.');
  expect(links[0]).toHaveAttribute('href', '/rakit/inspirasi?mode=couple');
  expect(screen.getByRole('link', { name: 'Bantu aku pilih' })).toHaveAttribute(
    'href',
    '/rakit/tali?next=' + encodeURIComponent('/rakit/bantu?mode=couple'),
  );
  expect(screen.getByRole('link', { name: 'Rakit dari nol' })).toHaveAttribute(
    'href',
    '/rakit/tali?next=/rakit/editor&from=nol&mode=couple',
  );
});

test('couple: Lanjut aktif hanya setelah gelang 2 dibuat', async () => {
  const user = userEvent.setup();
  startCouple();
  render(<EditorClient />);
  const lanjut = screen.getByRole('button', { name: 'Lanjut' });
  expect(lanjut).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Buat pasangannya' }));
  expect(useBuilder.getState().strands).toHaveLength(2);
  expect(screen.queryByRole('button', { name: 'Buat pasangannya' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
  await user.click(screen.getByRole('button', { name: 'Lanjut' }));
  expect(push).toHaveBeenCalledWith('/kartu');
});

test('couple: tab mengganti gelang aktif', async () => {
  const user = userEvent.setup();
  startCouple();
  render(<EditorClient />);
  expect(screen.getByRole('tab', { name: 'Gelang 1' })).toHaveAttribute('aria-selected', 'true');
  await user.click(screen.getByRole('button', { name: 'Buat pasangannya' }));
  expect(screen.getByRole('tab', { name: 'Gelang 2' })).toHaveAttribute('aria-selected', 'true');
  await user.click(screen.getByRole('tab', { name: 'Gelang 1' }));
  expect(useBuilder.getState().active).toBe(0);
  expect(screen.getByRole('tab', { name: 'Gelang 1' })).toHaveAttribute('aria-selected', 'true');
  await user.click(screen.getByRole('tab', { name: 'Gelang 2' }));
  expect(useBuilder.getState().active).toBe(1);
});

test('couple: gelang yang dikosongkan menahan Lanjut sampai diisi lagi', async () => {
  const user = userEvent.setup();
  startCouple();
  render(<EditorClient />);
  await user.click(screen.getByRole('button', { name: 'Buat pasangannya' }));
  await user.click(screen.getByRole('button', { name: 'Kosongkan' }));
  await user.click(screen.getByRole('button', { name: 'Ya, kosongkan' }));
  expect(screen.getByRole('button', { name: 'Lanjut' })).toHaveAccessibleDescription('Gelangnya masih kosong. Tambah manik dulu.');
  await user.click(screen.getByRole('tab', { name: 'Gelang 1' }));
  expect(screen.getByRole('button', { name: 'Lanjut' })).toHaveAccessibleDescription('Gelang satunya masih kosong.');
  await user.click(screen.getByRole('tab', { name: 'Gelang 2' }));
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(screen.getByRole('button', { name: 'Lanjut' })).toBeEnabled();
});

test('mode single tidak punya tab gelang', () => {
  useBuilder.getState().dispatch({
    type: 'start', mode: 'single', source: { kind: 'nol' },
    strand: { cordId: 'senar', wristCm: 16, items: [] },
  });
  render(<EditorClient />);
  expect(screen.queryByRole('tab', { name: 'Gelang 1' })).not.toBeInTheDocument();
});

test('ikon ukuran membuka lembar tali dan ukuran untuk gelang aktif', async () => {
  const user = userEvent.setup();
  startCouple();
  render(<EditorClient />);
  await user.click(screen.getByRole('button', { name: 'Buat pasangannya' }));
  await user.click(screen.getByRole('button', { name: 'Ubah tali & ukuran' }));
  await user.click(screen.getByRole('button', { name: '15 cm' }));
  const { strands } = useBuilder.getState();
  expect(strands[1].wristCm).toBe(15);
  expect(strands[0].wristCm).toBe(16);
});
