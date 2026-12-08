import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import PhotoCropper from './PhotoCropper';

// jsdom tidak memuat gambar: ukuran asli diisi manual lalu load dipicu.
function loadAs(img: HTMLImageElement, w: number, h: number) {
  Object.defineProperty(img, 'naturalWidth', { configurable: true, value: w });
  Object.defineProperty(img, 'naturalHeight', { configurable: true, value: h });
  fireEvent.load(img);
}
const drag = (el: Element, dx: number, dy = 0) => {
  fireEvent.pointerDown(el, { clientX: 100, clientY: 100, pointerId: 1 });
  fireEvent.pointerMove(el, { clientX: 100 + dx, clientY: 100 + dy, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerId: 1 });
};

test('foto lanskap bisa digeser mendatar di zoom 1, dan dijepit di tepi foto', () => {
  const onChange = vi.fn();
  render(<PhotoCropper photoUrl="blob:x" crop={{ x: 0, y: 0, zoom: 1 }} onChange={onChange} size={200} />);
  const area = screen.getByRole('group', { name: 'Geser foto' });
  const img = area.querySelector('img')!;
  loadAs(img, 3000, 1500);
  expect(img.style.width).toBe('400px');
  expect(img.style.height).toBe('200px');
  drag(area, 40, 40);
  expect(onChange).toHaveBeenLastCalledWith({ x: 0.2, y: 0, zoom: 1 });
  drag(area, 400);
  expect(onChange).toHaveBeenLastCalledWith({ x: 0.5, y: 0, zoom: 1 });
});

test('sebelum ukuran foto diketahui, zoom 1 tidak bisa digeser', () => {
  const onChange = vi.fn();
  render(<PhotoCropper photoUrl="blob:x" crop={{ x: 0, y: 0, zoom: 1 }} onChange={onChange} size={200} />);
  drag(screen.getByRole('group', { name: 'Geser foto' }), 40);
  expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0, zoom: 1 });
});

test('zoom memakai batas yang sama dengan ukuran foto', () => {
  const onChange = vi.fn();
  render(<PhotoCropper photoUrl="blob:x" crop={{ x: 0.5, y: 0, zoom: 2 }} onChange={onChange} size={200} />);
  loadAs(screen.getByRole('group', { name: 'Geser foto' }).querySelector('img')!, 1000, 2000);
  fireEvent.change(screen.getByLabelText('Zoom'), { target: { value: '1' } });
  expect(onChange).toHaveBeenLastCalledWith({ x: 0, y: 0, zoom: 1 });
});
