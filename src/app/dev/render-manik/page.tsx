import { notFound } from 'next/navigation';
import RenderManik from './RenderManik';

// Alat pengembang, tidak ada di production: merender gambar tiap manik dari model 3D yang sama dengan animasi.
// Dipakai oleh scripts/render-manik-3d.mjs.
export default function RenderManikPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <RenderManik />;
}
