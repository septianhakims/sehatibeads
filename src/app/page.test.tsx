import { render, screen } from '@testing-library/react';
import Home from './page';
test('beranda menampilkan nama brand', () => {
  render(<Home />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sehati Beads');
});
