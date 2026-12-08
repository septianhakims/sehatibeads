import { notFound } from 'next/navigation';
import { getCatalog } from '@/catalog';
import DetailClient from './DetailClient';

export default async function KoleksiDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = getCatalog().collections.find(c => c.slug === slug);
  if (!design) notFound();
  return <DetailClient design={design} />;
}
