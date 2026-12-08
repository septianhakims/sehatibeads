import Link from 'next/link';
import BraceletView from '@/components/BraceletView';
import type { Catalog, CollectionDesign } from '@/catalog';

const rupiah = new Intl.NumberFormat('id-ID');

export default function CollectionCard({ design, catalog }: { design: CollectionDesign; catalog: Catalog }) {
  return (
    <Link
      href={`/koleksi/${design.slug}`}
      className="flex flex-col items-center gap-2 rounded-2xl bg-soft px-4 py-5 text-center"
    >
      <BraceletView strand={design.strand} catalog={catalog} size={120} />
      <span className="font-serif text-2xl font-semibold text-ink">{design.name}</span>
      <span className="text-sm text-ink/70">{design.description}</span>
      <span className="text-sm font-semibold text-ink">
        {design.priceIdr === null ? 'harga dikonfirmasi admin' : `Rp ${rupiah.format(design.priceIdr)}`}
      </span>
    </Link>
  );
}
