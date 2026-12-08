import { Suspense } from 'react';
import { getCatalog } from '@/catalog';
import KoleksiDetail from './KoleksiDetail';

export function generateStaticParams() {
  return getCatalog().collections.map(c => ({ slug: c.slug }));
}

// params dibaca di dalam Suspense (KoleksiDetail), supaya semua link produk memakai satu App Shell
// dan navigasi tetap instan (Next 16 instant navigation, pesan "instant-shell-url-data").
export default function KoleksiDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense>
      <KoleksiDetail params={params} />
    </Suspense>
  );
}
