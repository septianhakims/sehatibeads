import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import Shell from './Shell';

const back = vi.fn();
const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ back, push }) }));

afterEach(() => { back.mockReset(); push.mockReset(); });

test('Shell: header berisi tombol Kembali dan tautan ke beranda; isi halaman di main', () => {
  render(<Shell><p>isi</p></Shell>);
  const header = within(screen.getByRole('banner'));
  expect(header.getByRole('button', { name: 'Kembali' })).toBeInTheDocument();
  expect(header.getByRole('link', { name: 'Sehati Beads, ke beranda' })).toHaveAttribute('href', '/');
  expect(within(screen.getByRole('main')).getByText('isi')).toBeInTheDocument();
});

test('Kembali memakai riwayat browser bila ada', async () => {
  const user = userEvent.setup();
  window.history.pushState({}, '', '/rakit');
  render(<Shell><p>isi</p></Shell>);
  await user.click(screen.getByRole('button', { name: 'Kembali' }));
  expect(back).toHaveBeenCalledTimes(1);
  expect(push).not.toHaveBeenCalled();
});

test('nav={false}: tanpa header', () => {
  render(<Shell nav={false}><p>isi</p></Shell>);
  expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Kembali' })).not.toBeInTheDocument();
});
