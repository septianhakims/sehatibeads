import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getCatalog } from '@/catalog';
import DetailClient from './DetailClient';

export function generateStaticParams() {
  return getCatalog().collections.map(c => ({ slug: c.slug }));
}

export default async function KoleksiDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = getCatalog().collections.find(c => c.slug === slug);
  if (!design) notFound();
  return (
    <Suspense>
      <DetailClient design={design} />
    </Suspense>
  );
}
