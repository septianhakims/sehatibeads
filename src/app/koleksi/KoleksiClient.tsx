'use client';

import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import CollectionCard from '@/components/CollectionCard';
import CollectionLabel from '@/components/CollectionLabel';
import { getCatalog } from '@/catalog';
import type { Catalog } from '@/catalog';

export default function KoleksiClient({ catalog = getCatalog() }: { catalog?: Catalog }) {
  const header = catalog.collectionHeaderPhoto;
  return (
    <Shell>
      <div className="flex flex-col gap-5 pb-8 pt-2">
        {header ? (
          // eslint-disable-next-line @next/next/no-img-element -- foto header statis dari /public; next/image tidak perlu
          <img src={header} alt="Koleksi Sehati Beads" className="w-full rounded-2xl object-cover" />
        ) : (
          <div data-testid="koleksi-banner" className="flex items-center justify-center overflow-hidden rounded-2xl bg-soft py-4">
            {catalog.collections.slice(0, 3).map(d => (
              <BraceletView key={d.slug} strand={d.strand} catalog={catalog} size={100} decorative />
            ))}
          </div>
        )}
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-4xl font-semibold text-ink">Koleksi</h1>
          <CollectionLabel />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {catalog.collections.map(design => (
            <CollectionCard key={design.slug} design={design} catalog={catalog} />
          ))}
        </div>
      </div>
    </Shell>
  );
}
