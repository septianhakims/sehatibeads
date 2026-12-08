import Link from 'next/link';
import BraceletView from '@/components/BraceletView';
import CollectionLabel, { CoupleChip } from '@/components/CollectionLabel';
import { designUnavailable } from '@/catalog/availability';
import type { Catalog, CollectionDesign } from '@/catalog';

const rupiah = new Intl.NumberFormat('id-ID');

export default function CollectionCard({ design, catalog }: { design: CollectionDesign; catalog: Catalog }) {
  const soldOut = designUnavailable(design, catalog);
  const cover = design.photos[0];
  return (
    <Link href={`/koleksi/${design.slug}`} className="flex flex-col gap-2 overflow-hidden rounded-2xl bg-soft pb-3">
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto katalog statis dari /public; ukuran asli belum diketahui, next/image tidak perlu
        <img src={cover} alt={design.name} className="aspect-[4/5] w-full object-cover" />
      ) : (
        <div className="flex aspect-[4/5] w-full items-center justify-center">
          <BraceletView strand={design.strand} catalog={catalog} size={130} decorative />
        </div>
      )}
      {/* Spasi {' '} memisahkan teks di nama tautan; di kolom flex spasi ini tidak tampil. */}
      <span className="flex flex-col items-start gap-1 px-3">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <CollectionLabel />{' '}
          {design.partner && <CoupleChip />}
        </span>{' '}
        <span className="font-serif text-lg font-semibold leading-tight text-ink">{design.name}</span>{' '}
        {soldOut && <><span className="rounded-full bg-ink/5 px-3 py-0.5 text-xs font-semibold text-ink/60">sementara habis</span>{' '}</>}
        <span className="text-sm font-semibold text-ink">
          {design.priceIdr === null ? 'harga dikonfirmasi admin' : `Rp ${rupiah.format(design.priceIdr)}`}
        </span>
      </span>
    </Link>
  );
}
