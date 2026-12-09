import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import DesainView from '@/app/desain/DesainView';
import { kodeFor } from './kode';

// Link pendek dari pesan WhatsApp: /d/<id> menampilkan desain yang sama dengan /desain#<kode>.
// Gambar pratinjau di chat dibuat oleh opengraph-image.tsx di folder ini.
const title = 'Desain gelang · Sehati Beads';
const description = 'Gelang, urutan manik, dan kartu pesanan.';
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: 'Sehati Beads', type: 'website' },
  robots: { index: false, follow: false },
};

async function Desain({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kode = await kodeFor(id);
  if (kode === null) notFound();
  return <DesainView kode={kode} />;
}

export default function DesainPendekPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <Desain params={params} />
    </Suspense>
  );
}
