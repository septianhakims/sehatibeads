import Link from 'next/link';
import BraceletView from '@/components/BraceletView';
import { hasUnavailableBead } from '@/catalog/availability';
import type { Catalog, CollectionDesign } from '@/catalog';

const rupiah = new Intl.NumberFormat('id-ID');

export default function CollectionCard({ design, catalog, href }: { design: CollectionDesign; catalog: Catalog; href?: string }) {
  const soldOut = hasUnavailableBead(design.strand, catalog);
  return (
    <Link
      href={href ?? `/koleksi/${design.slug}`}
      className="flex flex-col items-center gap-2 rounded-2xl bg-soft px-4 py-5 text-center"
    >
      <BraceletView strand={design.strand} catalog={catalog} size={120} decorative />
      {/* Spasi {' '} memisahkan teks di nama tautan; di kolom flex spasi ini tidak tampil. */}
      <span className="font-serif text-2xl font-semibold text-ink">{design.name}</span>{' '}
      <span className="text-sm text-ink/70">{design.description}</span>{' '}
      {soldOut && <><span className="rounded-full bg-ink/5 px-3 py-0.5 text-xs font-semibold text-ink/60">sementara habis</span>{' '}</>}
      <span className="text-sm font-semibold text-ink">
        {design.priceIdr === null ? 'harga dikonfirmasi admin' : `Rp ${rupiah.format(design.priceIdr)}`}
      </span>
    </Link>
  );
}
