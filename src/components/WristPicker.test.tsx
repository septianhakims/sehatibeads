import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import WristPicker from './WristPicker';

test('WristPicker: chip memanggil onChange dengan angka cm', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<WristPicker value={16} onChange={onChange} />);
  expect(screen.getByRole('button', { name: '16 cm' })).toHaveAttribute('aria-pressed', 'true');
  await user.click(screen.getByRole('button', { name: '18 cm' }));
  expect(onChange).toHaveBeenCalledWith(18);
});

test('WristPicker: Ukuran lain menerima koma, dan nilai di luar chip terbuka otomatis', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const { unmount } = render(<WristPicker value={undefined} onChange={onChange} />);
  await user.click(screen.getByRole('button', { name: 'Ukuran lain' }));
  await user.type(screen.getByLabelText('Ukuran pergelangan (cm)'), '15,5');
  expect(onChange).toHaveBeenLastCalledWith(15.5);
  unmount();
  render(<WristPicker value={15.5} onChange={onChange} />);
  expect(screen.getByLabelText('Ukuran pergelangan (cm)')).toHaveValue('15,5');
});

test('WristPicker: cara ukur membuka dan menutup lembar', async () => {
  const user = userEvent.setup();
  render(<WristPicker value={16} onChange={vi.fn()} />);
  await user.click(screen.getByRole('button', { name: 'cara ukur pakai benang' }));
  expect(screen.getByRole('dialog').querySelectorAll('li')).toHaveLength(3);
  await user.click(screen.getByRole('button', { name: 'Tutup' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
