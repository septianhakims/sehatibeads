'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function TopBar() {
  const router = useRouter();
  // Kembali ke halaman sebelumnya; dibuka langsung dari tautan (tanpa riwayat), ke beranda.
  function goBack() {
    if (window.history.length > 1) router.back();
    else router.push('/');
  }
  return (
    <header className="mb-2 grid grid-cols-[44px_1fr_44px] items-center">
      <button
        type="button"
        aria-label="Kembali"
        onClick={goBack}
        className="flex h-11 w-11 items-center justify-center rounded-full text-ink"
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <Link
        href="/"
        aria-label="Sehati Beads, ke beranda"
        className="flex min-h-11 items-center justify-center font-serif text-xl font-semibold text-ink"
      >
        Sehati Beads
      </Link>
    </header>
  );
}
