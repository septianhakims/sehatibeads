'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';

interface Props { title: string; onClose: () => void; children: ReactNode }

export default function Sheet({ title, onClose, children }: Props) {
  const headingId = useId();
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="max-h-[85vh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl bg-white p-5"
      >
        <h2 id={headingId} className="mb-3 font-serif text-2xl font-semibold text-ink">{title}</h2>
        {children}
        <button
          type="button"
          onClick={onClose}
          className="mt-2 min-h-11 w-full rounded-full border border-ink/20 px-6 text-[15px] font-semibold text-ink"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
