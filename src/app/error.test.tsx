import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';
import ErrorPage from './error';

beforeEach(() => {
  sessionStorage.clear();
  useBuilder.setState(initialState);
});

test('halaman galat: Mulai lagi mengosongkan desain dan menuju /rakit', async () => {
  const user = userEvent.setup();
  useBuilder.getState().dispatch({ type: 'start', mode: 'single', source: { kind: 'nol' }, strand: { cordId: 'senar', wristCm: 16, items: [{ uid: 'a', beadId: 'pink' }] } });
  expect(sessionStorage.getItem('sehati-builder')).toContain('pink');
  const reset = vi.fn();
  const retry = vi.fn();
  render(<ErrorPage error={new Error('x')} reset={reset} retry={retry} />);
  expect(screen.getByRole('heading', { name: 'Ada yang salah. Mulai lagi?' })).toBeInTheDocument();
  const link = screen.getByRole('link', { name: 'Mulai lagi' });
  expect(link).toHaveAttribute('href', '/rakit');
  await user.click(link);
  expect(useBuilder.getState().strands).toEqual([]);
  expect(sessionStorage.getItem('sehati-builder') ?? '').not.toContain('pink');
  expect(reset).toHaveBeenCalled();
});
