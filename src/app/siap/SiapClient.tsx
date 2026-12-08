'use client';

import Link from 'next/link';
import Shell from '@/components/Shell';
import CardPreview from '@/components/CardPreview';
import { formatCm, getCatalog } from '@/catalog';
import { useBuilder } from '@/builder/store';
import { useRequireStrands } from '@/builder/useRequireStrands';

// Halaman sementara; diganti di Rencana 2.
export default function SiapClient() {
  const ready = useRequireStrands();
  const strands = useBuilder(s => s.strands);
  const card = useBuilder(s => s.card);
  const source = useBuilder(s => s.source);
  const catalog = getCatalog();
  if (!ready) return null;

  return (
    <Shell>
      <div className="flex flex-col gap-5">
        <h1 className="font-serif text-3xl font-semibold text-ink">Desainmu siap</h1>
        <ul className="flex flex-col gap-1 text-[15px] text-ink">
          {strands.map((s, i) => (
            <li key={i}>
              {strands.length > 1 ? `Gelang ${i + 1}: ` : ''}
              {catalog.cords.find(c => c.id === s.cordId)?.name ?? s.cordId} · {formatCm(s.wristCm)} cm · {s.items.length} manik
            </li>
          ))}
          <li>{card.kind === 'foto' ? 'Kartu foto' : 'Kartu biasa'}</li>
          <li className="text-ink/70">Harga: harga dikonfirmasi admin</li>
        </ul>
        <CardPreview strands={strands} card={card} catalog={catalog} />
        <p className="text-center text-sm text-ink/70">Langkah berikutnya: pesan lewat WhatsApp. Fitur ini menyusul.</p>
        <Link
          href={source?.kind === 'koleksi' ? `/koleksi/${source.slug}` : '/rakit/editor'}
          className="flex min-h-12 w-full items-center justify-center rounded-full border border-ink/30 px-6 text-[15px] font-semibold text-ink"
        >
          {source?.kind === 'koleksi' ? 'Kembali ke produk' : 'Ubah desain'}
        </Link>
      </div>
    </Shell>
  );
}
