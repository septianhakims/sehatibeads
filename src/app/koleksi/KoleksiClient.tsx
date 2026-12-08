'use client';

import { useSearchParams } from 'next/navigation';
import Shell from '@/components/Shell';
import CollectionCard from '@/components/CollectionCard';
import { getCatalog } from '@/catalog';

export default function KoleksiClient() {
  const params = useSearchParams();
  const catalog = getCatalog();
  const remix = params.get('remix') === '1';
  const couple = params.get('mode') === 'couple';
  return (
    <Shell>
      <div className="flex flex-col gap-5 pb-8 pt-2">
        <h1 className="font-serif text-4xl font-semibold text-ink">{remix ? 'Pilih inspirasimu' : 'Koleksi'}</h1>
        <div className="flex flex-col gap-4">
          {catalog.collections.map(design => (
            <CollectionCard
              key={design.slug}
              design={design}
              catalog={catalog}
              href={couple ? `/koleksi/${design.slug}?mode=couple` : undefined}
            />
          ))}
        </div>
      </div>
    </Shell>
  );
}
