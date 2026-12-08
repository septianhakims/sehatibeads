import { render, screen } from '@testing-library/react';
import { sampleCatalog } from '@/catalog/sample';
import { strandOf } from '@/bracelet/test-utils';
import BraceletView from './BraceletView';

test('menggambar satu gambar per item dengan alt nama manik', () => {
  render(<BraceletView strand={strandOf('senar', 16, ['pink','mutiara','ikan'])} catalog={sampleCatalog} size={240} />);
  expect(screen.getAllByRole('img')).toHaveLength(3);
  expect(screen.getByAltText('Ikan')).toBeInTheDocument();
});

test('onBeadTap membungkus manik dengan tombol bernama manik', () => {
  const onBeadTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, ['pink','ikan'])} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} />);
  screen.getByRole('button', { name: 'Ikan' }).click();
  expect(onBeadTap).toHaveBeenCalledWith('ikan-1', 1);
});

test('onGapTap membuat satu tombol sisip per item (gap akhir = gap 0)', () => {
  const onGapTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, ['pink','ikan'])} catalog={sampleCatalog} size={240} onGapTap={onGapTap} />);
  expect(screen.getAllByRole('button')).toHaveLength(2);
  screen.getByRole('button', { name: 'Sisipkan di posisi 1' }).click();
  expect(onGapTap).toHaveBeenCalledWith(0);
});

test('strand kosong dengan onGapTap punya tepat satu tombol sisip', () => {
  render(<BraceletView strand={strandOf('senar', 16, [])} catalog={sampleCatalog} size={240} onGapTap={() => {}} />);
  expect(screen.getAllByRole('button')).toHaveLength(1);
});

test('titik sisip mengikuti arah cincin: gap 1 di kanan titik bawah', () => {
  render(<BraceletView strand={strandOf('senar', 16, Array(10).fill('pink'))} catalog={sampleCatalog} size={240} onGapTap={() => {}} />);
  const left = (name: string) => parseFloat(screen.getByRole('button', { name }).style.left);
  expect(left('Sisipkan di posisi 1')).toBeCloseTo(120);
  expect(left('Sisipkan di posisi 2')).toBeGreaterThan(120);
  expect(left('Sisipkan di posisi 10')).toBeLessThan(120);
});

test('decorative: gambar alt kosong dan pembungkus aria-hidden', () => {
  const { container } = render(<BraceletView strand={strandOf('senar', 16, ['pink', 'ikan'])} catalog={sampleCatalog} size={240} decorative />);
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  const root = container.firstElementChild!;
  expect(root).toHaveAttribute('aria-hidden', 'true');
  root.querySelectorAll('img').forEach(img => expect(img).toHaveAttribute('alt', ''));
});
