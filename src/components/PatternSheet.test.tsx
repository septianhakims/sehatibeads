import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sampleCatalog } from '@/catalog/sample';
import { fillPattern } from '@/bracelet/pattern';
import PatternSheet from './PatternSheet';

const dots = (patternName: RegExp) =>
  Array.from(screen.getByRole('button', { name: patternName }).querySelectorAll('[data-bead]')).map(el => el.getAttribute('data-bead'));

test('tiap pola punya contoh gelang mini yang mengikuti warna pilihan', async () => {
  const user = userEvent.setup();
  render(<PatternSheet catalog={sampleCatalog} onApply={() => {}} onClose={() => {}} />);
  const dialog = within(screen.getByRole('dialog'));
  await user.click(dialog.getByRole('button', { name: 'Pink' }));
  await user.click(dialog.getByRole('button', { name: 'Mutiara' }));
  expect(dots(/Selang-seling/)).toEqual(fillPattern(['pink', 'mutiara'], 'seling', 24));
  expect(dots(/Blok/)).toEqual(fillPattern(['pink', 'mutiara'], 'blok', 24));
});

test('sebelum memilih warna, contoh pola tetap tampil dengan warna contoh', () => {
  render(<PatternSheet catalog={sampleCatalog} onApply={() => {}} onClose={() => {}} />);
  expect(dots(/Gradasi/)).toHaveLength(24);
  expect(new Set(dots(/Gradasi/)).size).toBeGreaterThan(1);
});

test('warna di Isi pola tidak memuat tali kosong', () => {
  render(<PatternSheet catalog={sampleCatalog} onApply={() => {}} onClose={() => {}} />);
  expect(screen.queryByRole('button', { name: 'Tali kosong' })).not.toBeInTheDocument();
});

test('model gelang bisa dipilih dan ikut dipakai', async () => {
  const user = userEvent.setup();
  const onApply = vi.fn();
  render(<PatternSheet catalog={sampleCatalog} onApply={onApply} onClose={() => {}} />);
  const dialog = within(screen.getByRole('dialog'));
  expect(dialog.getByRole('button', { name: /Penuh manik/ })).toHaveAttribute('aria-pressed', 'true');
  await user.click(dialog.getByRole('button', { name: /Satu blok/ }));
  await user.click(dialog.getByRole('button', { name: 'Pink' }));
  await user.click(dialog.getByRole('button', { name: 'Mutiara' }));
  await user.click(dialog.getByRole('button', { name: 'Pakai' }));
  expect(onApply).toHaveBeenCalledWith(['pink', 'mutiara'], 'seling', 'blok');
});

test('model awal mengikuti gelang yang sedang diedit', () => {
  render(<PatternSheet catalog={sampleCatalog} initialModel="titik" onApply={() => {}} onClose={() => {}} />);
  expect(screen.getByRole('button', { name: /Tiga titik/ })).toHaveAttribute('aria-pressed', 'true');
});

test('contoh model memakai tali di bagian kosong', () => {
  render(<PatternSheet catalog={sampleCatalog} onApply={() => {}} onClose={() => {}} />);
  expect(dots(/Satu blok/)).toContain('tali');
  expect(dots(/Penuh manik/)).not.toContain('tali');
});
