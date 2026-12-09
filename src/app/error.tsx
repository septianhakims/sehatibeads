'use client'; // Error boundary harus Client Component

import Link from 'next/link';
import Shell from '@/components/Shell';
import { initialState } from '@/builder/reducer';
import { useBuilder } from '@/builder/store';

// Batas galat akar: desain tersimpan bisa jadi penyebabnya, jadi "Mulai lagi" mengosongkannya.
export default function ErrorPage({ reset }: { error: unknown; reset: () => void; retry?: () => void }) {
  function startOver() {
    useBuilder.persist.clearStorage();
    useBuilder.setState(initialState);
    reset();
  }
  return (
    <Shell nav={false}>
      <div className="flex flex-col items-center gap-5 pb-8 pt-10 text-center">
        <h1 className="font-serif text-4xl font-semibold text-ink">Ada yang salah. Mulai lagi?</h1>
        <Link
          href="/rakit"
          onClick={startOver}
          className="flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white"
        >
          Mulai lagi
        </Link>
      </div>
    </Shell>
  );
}
