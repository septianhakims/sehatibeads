import Link from 'next/link';
import type { ReactNode } from 'react';

interface Props {
  id: string; // awalan id unik di halaman, untuk menghubungkan judul dan keterangan ke tautan
  href: string;
  title: string;
  description: string;
  thumb: ReactNode; // gambar kecil dekoratif di kiri
  primary?: boolean;
}

// Pilihan jalur (mis. di /rakit): kartu bergambar dengan judul dan satu kalimat penjelasan.
export default function ChoiceCard({ id, href, title, description, thumb, primary = false }: Props) {
  return (
    <Link
      href={href}
      aria-labelledby={`${id}-judul`}
      aria-describedby={`${id}-ket`}
      className={`flex items-center gap-4 rounded-2xl border p-4 ${primary ? 'border-accent bg-soft' : 'border-ink/15 bg-white'}`}
    >
      <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white">
        {thumb}
      </span>
      <span className="flex flex-1 flex-col gap-1 text-left">
        <span id={`${id}-judul`} className="text-base font-semibold text-ink">{title}</span>
        <span id={`${id}-ket`} className="text-sm text-ink/70">{description}</span>
      </span>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-ink/50">
        <path d="m9 18 6-6-6-6" />
      </svg>
    </Link>
  );
}
