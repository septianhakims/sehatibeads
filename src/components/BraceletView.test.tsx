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

test('onGapTap membuat tombol sisip untuk tiap celah', () => {
  const onGapTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, ['pink','ikan'])} catalog={sampleCatalog} size={240} onGapTap={onGapTap} />);
  expect(screen.getAllByRole('button')).toHaveLength(3);
  screen.getByRole('button', { name: 'Sisipkan di posisi 3' }).click();
  expect(onGapTap).toHaveBeenCalledWith(2);
});
