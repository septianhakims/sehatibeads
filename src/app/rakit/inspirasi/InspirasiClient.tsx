'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Shell from '@/components/Shell';
import BraceletView from '@/components/BraceletView';
import { getCatalog } from '@/catalog';
import type { Catalog } from '@/catalog';

export default function InspirasiClient({ catalog = getCatalog() }: { catalog?: Catalog }) {
  const params = useSearchParams();
  const couple = params.get('mode') === 'couple';
  return (
    <Shell>
      <div className="flex flex-col gap-5 pb-8 pt-2">
        <h1 className="font-serif text-4xl font-semibold text-ink">Pilih inspirasimu</h1>
        <ul className="flex flex-col gap-4">
          {catalog.inspirations.map(insp => (
            <li key={insp.slug}>
              {/* Seluruh kartu bisa ditap; "Pakai desain ini" cuma penanda, bukan tombol terpisah. */}
              <Link
                href={`/rakit/tali?next=/rakit/editor&from=inspirasi&slug=${encodeURIComponent(insp.slug)}${couple ? '&mode=couple' : ''}`}
                className="flex flex-col items-center gap-3 rounded-2xl bg-soft px-4 py-5"
              >
                <BraceletView strand={insp.strand} catalog={catalog} size={180} decorative />
                <h2 className="font-serif text-2xl font-semibold text-ink">{insp.name}</h2>
                <span className="flex min-h-11 w-full items-center justify-center rounded-full border border-ink/30 bg-white px-6 text-[15px] font-semibold text-ink">
                  Pakai desain ini
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
