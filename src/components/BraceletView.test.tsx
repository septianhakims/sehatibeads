import { fireEvent, render, screen } from '@testing-library/react';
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

// Di jsdom getBoundingClientRect bernilai 0, jadi pusat cincin = (size/2, size/2) dalam koordinat klien.
const pos = (el: HTMLElement) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) });

test('tap di sekitar cincin memilih manik terdekat, cukup sekali panggil', () => {
  const onBeadTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, Array(10).fill('pink'))} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} />);
  const target = screen.getAllByRole('button', { name: 'Pink' })[3];
  const { x, y } = pos(target);
  // 10 px lebih jauh dari pusat daripada manik itu: di luar tombolnya, tapi masih pita cincin
  const d = Math.hypot(x - 120, y - 120);
  fireEvent.click(screen.getByRole('group'), { clientX: 120 + (x - 120) * (d + 10) / d, clientY: 120 + (y - 120) * (d + 10) / d });
  expect(onBeadTap).toHaveBeenCalledTimes(1);
  expect(onBeadTap).toHaveBeenCalledWith('pink-3', 3);
});

test('tap di tengah cincin tidak memilih apa pun', () => {
  const onBeadTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, Array(10).fill('pink'))} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} />);
  fireEvent.click(screen.getByRole('group'), { clientX: 120, clientY: 120 });
  expect(onBeadTap).not.toHaveBeenCalled();
});

test('tap tombol manik langsung tidak memanggil dua kali', () => {
  const onBeadTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, ['pink', 'ikan'])} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} />);
  fireEvent.click(screen.getByRole('button', { name: 'Ikan' }));
  expect(onBeadTap).toHaveBeenCalledTimes(1);
});

test('mode sisip: tap di sekitar cincin memilih titik sisip terdekat', () => {
  const onGapTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, Array(10).fill('pink'))} catalog={sampleCatalog} size={240} onGapTap={onGapTap} />);
  const { x, y } = pos(screen.getByRole('button', { name: 'Sisipkan di posisi 7' }));
  fireEvent.click(screen.getByRole('group'), { clientX: x + 3, clientY: y });
  expect(onGapTap).toHaveBeenCalledWith(6);
});

// pink, pink, ikan, lalu 7 pink: total 3*9 + 10 = 37 mm
const dragStrand = () => strandOf('senar', 16, ['pink', 'pink', 'ikan', ...Array(7).fill('pink')]);
const gapPoint = (cumMm: number, r: number) => {
  const a = Math.PI / 2 - (2 * Math.PI * cumMm) / 37;
  return { clientX: 120 + r * Math.cos(a), clientY: 120 + r * Math.sin(a), pointerId: 1 };
};

test('seret hiasan di cincin lalu lepas: pindah ke titik sisip terdekat, bukan tap', () => {
  const onDragMove = vi.fn();
  const onBeadTap = vi.fn();
  render(<BraceletView strand={dragStrand()} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} canDrag={uid => uid === 'ikan-2'} onDragMove={onDragMove} />);
  const group = screen.getByRole('group');
  const ikan = pos(screen.getByRole('button', { name: 'Ikan' }));
  const r = Math.hypot(ikan.x - 120, ikan.y - 120);
  fireEvent.pointerDown(group, { clientX: ikan.x, clientY: ikan.y, pointerId: 1 });
  const target = gapPoint(25, r); // gap 6: 3+3+10+3+3+3
  fireEvent.pointerMove(group, target);
  expect(screen.getByTestId('hiasan-diseret')).toBeInTheDocument();
  fireEvent.pointerUp(group, target);
  fireEvent.click(group, target);
  expect(onDragMove).toHaveBeenCalledWith('ikan-2', 6);
  expect(onBeadTap).not.toHaveBeenCalled();
  expect(screen.queryByTestId('hiasan-diseret')).not.toBeInTheDocument();
});

test('tekan hiasan tanpa digeser tetap jadi tap biasa', () => {
  const onDragMove = vi.fn();
  const onBeadTap = vi.fn();
  render(<BraceletView strand={dragStrand()} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} canDrag={uid => uid === 'ikan-2'} onDragMove={onDragMove} />);
  const group = screen.getByRole('group');
  const ikan = pos(screen.getByRole('button', { name: 'Ikan' }));
  const at = { clientX: ikan.x, clientY: ikan.y, pointerId: 1 };
  fireEvent.pointerDown(group, at);
  fireEvent.pointerMove(group, { ...at, clientX: ikan.x + 3 }); // di bawah ambang seret
  fireEvent.pointerUp(group, at);
  fireEvent.click(group, at);
  expect(onDragMove).not.toHaveBeenCalled();
  expect(onBeadTap).toHaveBeenCalledWith('ikan-2', 2);
});

test('manik dasar tidak bisa diseret', () => {
  const onDragMove = vi.fn();
  render(<BraceletView strand={dragStrand()} catalog={sampleCatalog} size={240} onBeadTap={() => {}} canDrag={uid => uid === 'ikan-2'} onDragMove={onDragMove} />);
  const group = screen.getByRole('group');
  const pink = pos(screen.getAllByRole('button', { name: 'Pink' })[5]);
  const r = Math.hypot(pink.x - 120, pink.y - 120);
  fireEvent.pointerDown(group, { clientX: pink.x, clientY: pink.y, pointerId: 1 });
  fireEvent.pointerMove(group, gapPoint(3, r));
  fireEvent.pointerUp(group, gapPoint(3, r));
  expect(onDragMove).not.toHaveBeenCalled();
  expect(screen.queryByTestId('hiasan-diseret')).not.toBeInTheDocument();
});

test('tali kosong digambar sebagai tali, bukan gambar manik', () => {
  render(<BraceletView strand={strandOf('senar', 16, ['pink', 'tali', 'tali'])} catalog={sampleCatalog} size={240} />);
  expect(screen.getAllByRole('img')).toHaveLength(1);
  expect(screen.getByTestId('tali-gelang')).toBeInTheDocument();
});

test('gelang penuh manik tidak menggambar tali', () => {
  render(<BraceletView strand={strandOf('senar', 16, ['pink', 'mutiara'])} catalog={sampleCatalog} size={240} />);
  expect(screen.queryByTestId('tali-gelang')).not.toBeInTheDocument();
});

test('tali kosong bisa ditap seperti manik dasar', () => {
  const onBeadTap = vi.fn();
  render(<BraceletView strand={strandOf('senar', 16, ['pink', 'tali', 'tali'])} catalog={sampleCatalog} size={240} onBeadTap={onBeadTap} />);
  const tali = screen.getAllByRole('button', { name: 'Tali kosong' });
  expect(tali).toHaveLength(2);
  tali[0].click();
  expect(onBeadTap).toHaveBeenCalledWith('tali-1', 1);
});
